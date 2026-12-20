@echo off
cd /d "%~dp0.."
node training\server\train-server.mjs %*
