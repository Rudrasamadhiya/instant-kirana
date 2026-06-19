@echo off
setlocal enabledelayedexpansion

echo ============================================
echo  Claude Skills Installer (v3)
echo  Installs Frontend, Backend, Architecture,
echo  and Token-Optimization skill bundles
echo ============================================
echo.

set "SKILLS_DIR=%USERPROFILE%\.claude\skills"
set "SRC_DIR=%USERPROFILE%\skills-src"
set "TOOLS_DIR=%USERPROFILE%\tools"

where git >nul 2>nul
if errorlevel 1 (
    echo [ERROR] git is not installed or not on PATH. Install Git for Windows first.
    pause
    exit /b 1
)

echo Creating skill directories...
mkdir "%SKILLS_DIR%" 2>nul
mkdir "%SRC_DIR%" 2>nul
mkdir "%TOOLS_DIR%" 2>nul

REM ============================================
echo.
echo --- [1/5] Frontend / UI bundle ---

if not exist "%SRC_DIR%\anthropic-skills" (
    git clone https://github.com/anthropics/skills.git "%SRC_DIR%\anthropic-skills"
) else (
    git -C "%SRC_DIR%\anthropic-skills" pull
)
for %%S in (mcp-builder webapp-testing skill-creator) do (
    if exist "%SRC_DIR%\anthropic-skills\skills\%%S" (
        xcopy "%SRC_DIR%\anthropic-skills\skills\%%S" "%SKILLS_DIR%\%%S\" /E /I /Y >nul
        echo   installed: %%S
    )
)

if not exist "%SRC_DIR%\awesome-claude-design" (
    git clone https://github.com/rohitg00/awesome-claude-design.git "%SRC_DIR%\awesome-claude-design"
) else (
    git -C "%SRC_DIR%\awesome-claude-design" pull
)
mkdir "%SKILLS_DIR%\reference\awesome-claude-design" 2>nul
xcopy "%SRC_DIR%\awesome-claude-design" "%SKILLS_DIR%\reference\awesome-claude-design\" /E /I /Y >nul
echo   installed: reference/awesome-claude-design

REM --- ui-ux-pro-max via uipro-cli ---
REM uipro-cli has no --global flag: it installs ".claude/skills/ui-ux-pro-max"
REM into the CURRENT directory, so we run it from %USERPROFILE% to land it
REM in %USERPROFILE%\.claude\skills (= SKILLS_DIR).
where npm >nul 2>nul
if not errorlevel 1 (
    echo Installing ui-ux-pro-max via uipro-cli...
    call npm install -g uipro-cli >nul

    set "UIPRO_CMD="
    for /f "delims=" %%P in ('npm config get prefix') do set "NPM_PREFIX=%%P"
    if exist "!NPM_PREFIX!\uipro.cmd" set "UIPRO_CMD=!NPM_PREFIX!\uipro.cmd"

    pushd "%USERPROFILE%"
    if defined UIPRO_CMD (
        call "!UIPRO_CMD!" init --ai claude --force
        echo   installed: ui-ux-pro-max
    ) else (
        echo Falling back to npm exec for uipro-cli...
        call npm exec --yes uipro-cli -- init --ai claude --force
        if errorlevel 1 (
            echo [WARN] Could not run uipro-cli automatically.
            echo        Run this manually from your home folder: npm exec uipro-cli -- init --ai claude
        ) else (
            echo   installed: ui-ux-pro-max
        )
    )
    popd
) else (
    echo [WARN] npm not found - skipping ui-ux-pro-max. Install Node.js from nodejs.org, then re-run this script.
)

if not exist "%SRC_DIR%\jezweb-claude-skills" (
    git clone https://github.com/jezweb/claude-skills.git "%SRC_DIR%\jezweb-claude-skills"
) else (
    git -C "%SRC_DIR%\jezweb-claude-skills" pull
)

for %%S in (react-native shadcn-ui design-loop tailwind-theme-builder product-showcase react-patterns landing-page design-system design-review) do (
    if exist "%SRC_DIR%\jezweb-claude-skills\plugins\frontend\skills\%%S" (
        xcopy "%SRC_DIR%\jezweb-claude-skills\plugins\frontend\skills\%%S" "%SKILLS_DIR%\%%S\" /E /I /Y >nul
        echo   installed: %%S
    )
)

for %%S in (favicon-gen image-processing icon-set-generator ai-image-generator color-palette) do (
    if exist "%SRC_DIR%\jezweb-claude-skills\plugins\design-assets\skills\%%S" (
        xcopy "%SRC_DIR%\jezweb-claude-skills\plugins\design-assets\skills\%%S" "%SKILLS_DIR%\%%S\" /E /I /Y >nul
        echo   installed: %%S
    )
)

REM ============================================
echo.
echo --- [2/5] Backend / Automation bundle ---

if not exist "%SRC_DIR%\composio-skills" (
    git clone https://github.com/ComposioHQ/awesome-claude-skills.git "%SRC_DIR%\composio-skills"
) else (
    git -C "%SRC_DIR%\composio-skills" pull
)
for %%S in (connect connect-apps mcp-builder webapp-testing) do (
    if exist "%SRC_DIR%\composio-skills\composio-skills\%%S" (
        xcopy "%SRC_DIR%\composio-skills\composio-skills\%%S" "%SKILLS_DIR%\composio-%%S\" /E /I /Y >nul
        echo   installed: composio-%%S
    )
)
for %%S in (neon-automation prisma-automation turso-automation snowflake-automation algolia-automation docker-hub-automation) do (
    if exist "%SRC_DIR%\composio-skills\composio-skills\%%S" (
        xcopy "%SRC_DIR%\composio-skills\composio-skills\%%S" "%SKILLS_DIR%\%%S\" /E /I /Y >nul
        echo   installed: %%S
    )
)

for %%S in (hono-api-scaffolder cloudflare-worker-builder cloudflare-api d1-drizzle-schema d1-migration db-seed tanstack-start vite-flare-starter) do (
    if exist "%SRC_DIR%\jezweb-claude-skills\plugins\cloudflare\skills\%%S" (
        xcopy "%SRC_DIR%\jezweb-claude-skills\plugins\cloudflare\skills\%%S" "%SKILLS_DIR%\%%S\" /E /I /Y >nul
        echo   installed: %%S
    )
)

for %%S in (git-workflow vitest project-health codex-review github-release) do (
    if exist "%SRC_DIR%\jezweb-claude-skills\plugins\dev-tools\skills\%%S" (
        xcopy "%SRC_DIR%\jezweb-claude-skills\plugins\dev-tools\skills\%%S" "%SKILLS_DIR%\%%S\" /E /I /Y >nul
        echo   installed: %%S
    )
)

for %%S in (stripe-payments google-apps-script gws-setup gws-install) do (
    if exist "%SRC_DIR%\jezweb-claude-skills\plugins\integrations\skills\%%S" (
        xcopy "%SRC_DIR%\jezweb-claude-skills\plugins\integrations\skills\%%S" "%SKILLS_DIR%\%%S\" /E /I /Y >nul
        echo   installed: %%S
    )
)
if exist "%SRC_DIR%\jezweb-claude-skills\plugins\integrations\skills\mcp-builder" (
    xcopy "%SRC_DIR%\jezweb-claude-skills\plugins\integrations\skills\mcp-builder" "%SKILLS_DIR%\jezweb-mcp-builder\" /E /I /Y >nul
    echo   installed: jezweb-mcp-builder
)

REM ============================================
echo.
echo --- [3/5] Architecture / Engineering / Ops bundle ---

if not exist "%SRC_DIR%\knowledge-work-plugins" (
    git clone https://github.com/anthropics/knowledge-work-plugins.git "%SRC_DIR%\knowledge-work-plugins"
) else (
    git -C "%SRC_DIR%\knowledge-work-plugins" pull
)
for %%S in (architecture system-design code-review debug deploy-checklist documentation incident-response standup tech-debt testing-strategy) do (
    if exist "%SRC_DIR%\knowledge-work-plugins\engineering\skills\%%S" (
        xcopy "%SRC_DIR%\knowledge-work-plugins\engineering\skills\%%S" "%SKILLS_DIR%\%%S\" /E /I /Y >nul
        echo   installed: %%S
    )
)
for %%S in (runbook capacity-plan change-request process-doc process-optimization) do (
    if exist "%SRC_DIR%\knowledge-work-plugins\operations\skills\%%S" (
        xcopy "%SRC_DIR%\knowledge-work-plugins\operations\skills\%%S" "%SKILLS_DIR%\%%S\" /E /I /Y >nul
        echo   installed: %%S
    )
)
if exist "%SRC_DIR%\anthropic-skills\skills\doc-coauthoring" (
    xcopy "%SRC_DIR%\anthropic-skills\skills\doc-coauthoring" "%SKILLS_DIR%\doc-coauthoring\" /E /I /Y >nul
    echo   installed: doc-coauthoring
)

REM ============================================
echo.
echo --- [4/5] Token Optimization tools ---

where npx >nul 2>nul
if not errorlevel 1 (
    echo   cc-prune: run via "npx ccprune"
) else (
    where npm >nul 2>nul
    if not errorlevel 1 (
        echo   npx not found, but npm is - run via: npm exec ccprune
    ) else (
        echo [WARN] Neither npx nor npm found - cc-prune needs Node.js.
    )
)

if not exist "%TOOLS_DIR%\Claude-Token-Saver" (
    git clone https://github.com/awesomo913/Claude-Token-Saver.git "%TOOLS_DIR%\Claude-Token-Saver"
) else (
    git -C "%TOOLS_DIR%\Claude-Token-Saver" pull
)
where pip >nul 2>nul
if not errorlevel 1 (
    pip install customtkinter pyperclip tiktoken --break-system-packages
    echo   installed: Claude-Token-Saver - deps installed
) else (
    echo [WARN] pip not found - install Python, then run pip install customtkinter pyperclip tiktoken --break-system-packages
)

if not exist "%TOOLS_DIR%\claude-token-efficient" (
    git clone https://github.com/drona23/claude-token-efficient.git "%TOOLS_DIR%\claude-token-efficient"
) else (
    git -C "%TOOLS_DIR%\claude-token-efficient" pull
)
echo   cloned: claude-token-efficient - copy profiles\CLAUDE.coding.md to your project root as CLAUDE.md when needed

if not exist "%TOOLS_DIR%\claude-token-saver-mcp" (
    git clone https://github.com/BlackFoil/claude-token-saver-mcp.git "%TOOLS_DIR%\claude-token-saver-mcp"
) else (
    git -C "%TOOLS_DIR%\claude-token-saver-mcp" pull
)
echo   cloned: claude-token-saver-mcp - register manually in your MCP config to enable

REM ============================================
echo.
echo --- [5/5] Done ---
echo.
echo All available skills copied to: %SKILLS_DIR%
echo Source repos cloned to:         %SRC_DIR%
echo Token tools cloned to:          %TOOLS_DIR%
echo.
echo Restart Claude Code / Cowork, then run /list-skills to confirm.
echo.
pause
