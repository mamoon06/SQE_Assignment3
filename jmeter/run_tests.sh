#!/usr/bin/env bash
# Runs the same plan twice; ONLY the number of users changes.
# Start Flask first (python backend/app.py) with debug OFF.
set -e
cd "$(dirname "$0")"
rm -rf results && mkdir -p results
for U in 5 20; do
  jmeter -n -t student_load_test.jmx \
    -Jthreads=$U -Jrampup=5 -Jloops=50 -Jthink=200 \
    -l results/results_${U}users.jtl \
    -e -o results/report_${U}users
done
echo "Open results/report_5users/index.html and results/report_20users/index.html"
