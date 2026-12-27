#!/bin/sh
set -eu

usage() {
  printf '%s\n' \
    'Usage:' \
    '  sh scripts/milestone-checks.sh start' \
    '  sh scripts/milestone-checks.sh status <run-directory>' >&2
  exit 2
}

write_value() {
  value=$1
  file=$2
  temp_file="$file.tmp.$$"
  printf '%s\n' "$value" > "$temp_file"
  mv "$temp_file" "$file"
}

read_value() {
  if [ -f "$1" ]; then
    cat "$1"
  fi
}

command=${1:-}

case "$command" in
  start)
    [ "$#" -eq 1 ] || usage
    command -v flock >/dev/null 2>&1 || {
      printf '%s\n' 'flock is required (provided by util-linux on Linux).' >&2
      exit 127
    }
    umask 077
    repo_root=$(git rev-parse --show-toplevel)
    lock_file=${TMPDIR:-/tmp}/ceki-milestone-checks.flock
    exec 9>>"$lock_file"
    if ! flock -n 9; then
      active_run=$(cat "$lock_file" 2>/dev/null || true)
      if [ -n "$active_run" ]; then
        printf 'A validation run is already active. Run directory: %s\n' "$active_run" >&2
      else
        printf '%s\n' 'A validation run is already starting; retry after it prints its run directory.' >&2
      fi
      exit 1
    fi
    : > "$lock_file"

    if ! run_dir=$(mktemp -d "${TMPDIR:-/tmp}/ceki-milestone-checks.XXXXXX"); then
      exit 1
    fi

    printf '%s\n' "$repo_root" > "$run_dir/repo-root"
    printf '%s\n' "$(date +%s)" > "$run_dir/started_at"
    printf '%s\n' 'queued' > "$run_dir/state"
    for check in typecheck lint test; do
      printf '%s\n' 'queued' > "$run_dir/$check.status"
    done
    printf '%s\n' "$run_dir" >&9

    nohup sh "$repo_root/scripts/milestone-checks.sh" worker "$run_dir" 9>&9 </dev/null >/dev/null 2>&1 &
    worker_pid=$!
    printf '%s\n' "$worker_pid" > "$run_dir/worker.pid"
    printf 'Started typecheck → lint → test sequentially in background (pid %s).\nRun directory: %s\nCheck later with: sh scripts/milestone-checks.sh status %s\n' "$worker_pid" "$run_dir" "$run_dir"
    ;;

  status)
    [ "$#" -eq 2 ] || usage
    run_dir=$2
    [ -d "$run_dir" ] || { printf 'No such run directory: %s\n' "$run_dir" >&2; exit 2; }

    state=$(read_value "$run_dir/state")
    worker_pid=$(read_value "$run_dir/worker.pid")
    case "$state" in
      running:*)
        if [ -z "$worker_pid" ] || ! kill -0 "$worker_pid" 2>/dev/null; then
          state=interrupted
          write_value "$state" "$run_dir/state"
          write_value "$(date +%s)" "$run_dir/finished_at"
        fi
        ;;
      queued)
        if [ -z "$worker_pid" ]; then
          state=interrupted
          write_value "$state" "$run_dir/state"
          write_value "$(date +%s)" "$run_dir/finished_at"
        fi
        ;;
    esac

    now=$(date +%s)
    started_at=$(read_value "$run_dir/started_at")
    finished_at=$(read_value "$run_dir/finished_at")
    if [ -n "$finished_at" ]; then
      elapsed=$((finished_at - started_at))
    else
      elapsed=$((now - started_at))
    fi
    printf 'State: %s\nElapsed: %ss\n' "$state" "$elapsed"

    for check in typecheck lint test; do
      check_status=$(read_value "$run_dir/$check.status")
      duration=$(read_value "$run_dir/$check.duration")
      if [ -z "$duration" ] && [ "$check_status" = running ]; then
        check_started=$(read_value "$run_dir/$check.started_at")
        if [ -n "$check_started" ]; then duration=$((now - check_started)); fi
      fi
      case "$check_status" in
        failed:*) printf '%s: %s (log: %s/%s.log)\n' "$check" "$check_status" "$run_dir" "$check" ;;
        *)
          if [ -n "$duration" ]; then
            printf '%s: %s (%ss)\n' "$check" "$check_status" "$duration"
          else
            printf '%s: %s\n' "$check" "$check_status"
          fi
          ;;
      esac
    done
    case "$state" in
      complete-with-failures|interrupted) exit 1 ;;
    esac
    ;;

  worker)
    [ "$#" -eq 2 ] || usage
    run_dir=$2
    repo_root=$(read_value "$run_dir/repo-root")
    umask 077
    trap 'write_value interrupted "$run_dir/state"; write_value "$(date +%s)" "$run_dir/finished_at"; exit 143' HUP INT TERM

    cd "$repo_root"
    failed=0
    for check in typecheck lint test; do
      check_started=$(date +%s)
      write_value "$check_started" "$run_dir/$check.started_at"
      write_value running "$run_dir/$check.status"
      write_value "running:$check" "$run_dir/state"
      if npm run "$check" > "$run_dir/$check.log" 2>&1; then
        exit_code=0
      else
        exit_code=$?
        failed=1
      fi
      duration=$(($(date +%s) - check_started))
      write_value "$duration" "$run_dir/$check.duration"
      if [ "$exit_code" -eq 0 ]; then
        write_value passed "$run_dir/$check.status"
      else
        write_value "failed:$exit_code" "$run_dir/$check.status"
      fi
    done

    write_value "$(date +%s)" "$run_dir/finished_at"
    if [ "$failed" -eq 0 ]; then
      write_value complete "$run_dir/state"
    else
      write_value complete-with-failures "$run_dir/state"
    fi
    ;;

  *)
    usage
    ;;
esac
