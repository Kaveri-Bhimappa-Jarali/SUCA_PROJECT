#!/usr/bin/env python
import sys
import os
import uvicorn

# Ensure we're in the right directory
script_dir = os.path.dirname(os.path.abspath(__file__))
os.chdir(script_dir)

# Start the server
uvicorn.run('main:app', host='127.0.0.1', port=8000)
