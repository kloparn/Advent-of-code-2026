#!/usr/bin/env bash

# -------------- Run each day --------------------
startTime=$(date +%s%N)
totalFailed=0
dayNames=()
dayTimes=()
dayStatuses=()

for day in day-*/index.ts; do
    if [ ! -f "$day" ]; then
        continue
    fi

    printf '\nRunning %s\n' "$day"
    dayStart=$(date +%s%N)
    node "$day"
    dayStatus=$?
    dayEnd=$(date +%s%N)

    dayNames+=("$day")
    dayTimes+=("$(( (dayEnd - dayStart) / 1000000 ))")
    dayStatuses+=("$dayStatus")

    if [ "$dayStatus" -ne 0 ]; then
        totalFailed=1
    fi
done

# -------------- Summary --------------------
printf '\nSummary\n'
for i in "${!dayNames[@]}"; do
    elapsed=${dayTimes[$i]}
    printf '%s: %d.%03d seconds' \
        "${dayNames[$i]}" \
        "$((elapsed / 1000))" \
        "$((elapsed % 1000))"

    if [ "${dayStatuses[$i]}" -eq 0 ]; then
        printf ' (finished)\n'
    else
        printf ' (failed with exit code %s)\n' "${dayStatuses[$i]}"
    fi
done

endTime=$(date +%s%N)
totalElapsed=$(( (endTime - startTime) / 1000000 ))
printf 'Total elapsed: %d.%03d seconds\n' \
    "$((totalElapsed / 1000))" \
    "$((totalElapsed % 1000))"

exit "$totalFailed"
