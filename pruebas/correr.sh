#!/bin/bash
xvfb-run -a -s "-ac -screen 0 1280x1024x24" node "$@" 2>&1 | grep -v "^$" | head -30
