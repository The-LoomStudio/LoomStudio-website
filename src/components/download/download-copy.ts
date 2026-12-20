import type { SiteLocale } from '../../lib/i18n'

export const operations = [
  ['git clone https://github.com/The-LoomStudio/LoomStudio.git', 'cd LoomStudio', 'npm start'],
  ['npm start'],
  ['git pull --ff-only', 'npm exec --yes --package=pnpm@9.15.0 -- pnpm install --frozen-lockfile', 'npm exec --yes --package=pnpm@9.15.0 -- pnpm build:app', 'npm start'],
]

export const downloadCopy = {
  'zh-CN': {
    modes: ['首次安装', '日常启动', '更新源码'], platform: '选择系统', modeLabel: '选择操作',
    title: '在本地启动工作台', copy: '复制全部命令', copying: '正在复制', copied: '已复制', failed: '重试复制',
    ready: '复制后，在本地终端粘贴运行。', success: '命令已复制。切回终端，粘贴后按回车运行。',
    error: '无法访问剪贴板，请选中下方命令手动复制。', select: '点选步骤，看看这一步做什么。',
    contexts: ['从准备存放程序的目录开始。', '先进入已有的 LoomStudio 目录，再执行启动命令。', '先停止服务并备份数据，再在 LoomStudio 目录更新。'],
    names: [['获取源码', '进入目录', '启动工作台'], ['启动工作台'], ['拉取源码', '安装依赖', '重新构建', '启动工作台']],
    help: [
      ['下载源码到一个新的 LoomStudio 文件夹。需要提前安装 Git。', '让终端进入刚刚克隆的程序目录。后续命令都在这里执行。', '首次运行会安装依赖，并在缺少构建时构建应用。保持终端开启，按它显示的地址打开工作台。'],
      ['再次使用时不必重新克隆。保持终端开启，退出时按 Ctrl+C 停止服务。'],
      ['拉取最新源码；如有本地改动或冲突，先处理改动再更新。', '使用固定版本 pnpm 安装与锁文件匹配的依赖。', '拉取新源码后重新构建应用，确保运行最新版本。', '构建完成后启动服务，终端会显示访问地址和实际数据目录。'],
    ],
    tips: ['打开 Windows Terminal 或 PowerShell，确保 git、node、npm 可用。', '打开“终端”运行 npm start；也可按本机权限使用 start.command。', '打开终端运行 npm start 即可启动。'],
    footer: '源码启动 · 需要 Git 与 Node.js 24.22.0+', hint: '安装包准备中。当前提供源码启动方式。',
  },
  en: {
    modes: ['First install', 'Start again', 'Update source'], platform: 'Choose a system', modeLabel: 'Choose an operation',
    title: 'A local workbench', copy: 'Copy all commands', copying: 'Copying', copied: 'Copied', failed: 'Try copying again',
    ready: 'Paste these commands into a local terminal to run them.', success: 'Commands copied. Paste into the terminal and press Enter.',
    error: 'Clipboard unavailable. Select the commands below and copy them manually.', select: 'Select a step to see what it does.',
    contexts: ['Start in the intended installation folder.', 'Open the existing LoomStudio folder before running this command.', 'Stop the server and back up the data, then update from the LoomStudio folder.'],
    names: [['Get the source', 'Open the folder', 'Start Loom'], ['Start Loom'], ['Pull changes', 'Install dependencies', 'Rebuild', 'Start Loom']],
    help: [
      ['Clone the source into a new LoomStudio folder. Install Git first.', 'Enter the cloned project folder. Run the remaining commands there.', 'The first start installs dependencies and builds missing output. Keep the terminal open and visit the address it displays.'],
      ['No need to clone again. Keep the terminal open while playing; press Ctrl+C to stop the server.'],
      ['Pull the latest changes (fast-forward only). Resolve any local edits or conflicts first.', 'Install dependencies matching the lockfile with the pinned pnpm version.', 'Rebuild the app so the latest source changes take effect.', 'Start the rebuilt app. The terminal displays the URL and data directory.'],
    ],
    tips: ['Use Windows Terminal or PowerShell with git, node, and npm available.', 'Open Terminal and run npm start (or use start.command depending on Mac permissions).', 'Open a terminal and run npm start.'],
    footer: 'From source · Git & Node.js 24.22.0+', hint: 'Installers are still in preparation. Use the source commands for now.',
  },
  ja: {
    modes: ['初回インストール', 'もう一度起動', 'ソースを更新'], platform: 'システムを選択', modeLabel: '操作を選択',
    title: 'ローカルでスタジオを起動', copy: 'すべてコピー', copying: 'コピー中', copied: 'コピー済み', failed: '再試行',
    ready: '自分のターミナルに貼り付けて実行してください。', success: 'コピーしました。ターミナルに貼り付け、Enter キーで実行してください。',
    error: 'クリップボードを利用できません。下のコマンドを選択して手動でコピーしてください。', select: 'ステップを選ぶと説明が表示されます。',
    contexts: ['アプリを保存するフォルダから始めます。', '既存の LoomStudio フォルダで実行してください。', 'サービスを停止しデータをバックアップしてから、LoomStudio フォルダで更新します。'],
    names: [['ソースを取得', 'フォルダへ移動', '起動'], ['起動'], ['更新を取得', '依存関係を導入', '再ビルド', '起動']],
    help: [
      ['Git を事前にインストールし、新しい LoomStudio フォルダにソースを取得します。', '取得したフォルダに移動します。以降のコマンドはここで実行します。', '初回は依存関係を導入し、不足するビルドを作成します。ターミナルを開いたまま、表示された URL にアクセスしてください。'],
      ['再取得は不要です。利用中はターミナルを開いたままにし、終了時は Ctrl+C で停止します。'],
      ['最新のソースを取得します（fast-forward のみ）。ローカル変更や競合がある場合は先に整理してください。', '固定バージョンの pnpm でロックファイルに一致する依存関係を導入します。', '更新内容を反映するため、アプリを再ビルドします。', 'ビルドしたアプリを起動します。URL とデータ保存先はターミナルに表示されます。'],
    ],
    tips: ['Windows Terminal または PowerShell を開き、git・node・npm が使えることを確認してください。', '「ターミナル」で npm start を実行します（環境に応じて start.command も利用できます）。', 'ターミナルで npm start を実行してください。'],
    footer: 'ソースから起動 · Git と Node.js 24.22.0+', hint: 'インストーラは準備中です。現在はソースから起動できます。',
  },
  ko: {
    modes: ['처음 설치', '다시 실행', '소스 업데이트'], platform: '운영체제 선택', modeLabel: '작업 선택',
    title: '로컬 작업실 실행', copy: '전체 명령어 복사', copying: '복사 중', copied: '복사 완료', failed: '다시 복사',
    ready: '자신의 터미널에 붙여넣어 실행하세요.', success: '복사했습니다. 터미널에 붙여넣고 Enter를 누르세요.',
    error: '클립보드를 사용할 수 없습니다. 아래 명령어를 선택해 직접 복사하세요.', select: '단계를 선택하면 설명을 볼 수 있습니다.',
    contexts: ['프로그램을 보관할 폴더에서 시작하세요.', '기존 LoomStudio 폴더에서 실행하세요.', '서비스를 중지하고 데이터를 백업한 뒤 LoomStudio 폴더에서 업데이트하세요.'],
    names: [['소스 받기', '폴더로 이동', '실행'], ['실행'], ['변경 받기', '의존성 설치', '다시 빌드', '실행']],
    help: [
      ['Git을 먼저 설치하세요. 새 LoomStudio 폴더에 소스를 받습니다.', '받은 프로그램 폴더로 이동합니다. 이후 명령어는 이곳에서 실행합니다.', '처음 실행하면 의존성을 설치하고 없는 빌드 결과물을 생성합니다. 터미널을 열어 두고 표시된 주소로 접속하세요.'],
      ['다시 받을 필요가 없습니다. 사용 중에는 터미널을 열어 두고 Ctrl+C로 종료하세요.'],
      ['최신 소스를 받아옵니다(fast-forward 전용). 로컬 변경이나 충돌이 있으면 먼저 정리하세요.', '고정된 pnpm 버전으로 잠금 파일에 맞는 의존성을 설치합니다.', '새 변경 사항이 반영되도록 앱을 다시 빌드합니다.', '빌드한 앱을 실행합니다. 접속 주소와 데이터 폴더가 터미널에 표시됩니다.'],
    ],
    tips: ['Windows Terminal 또는 PowerShell을 열고 git, node, npm을 사용할 수 있는지 확인하세요.', '터미널에서 npm start를 실행하세요(설정에 따라 start.command도 사용할 수 있습니다).', '터미널에서 npm start를 실행하세요.'],
    footer: '소스 실행 · Git 및 Node.js 24.22.0+', hint: '설치 패키지를 준비 중입니다. 지금은 소스 명령어를 이용하세요.',
  },
} satisfies Record<SiteLocale, unknown>
