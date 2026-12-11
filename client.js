// dsh-artifacts - browser half.
//
// Two registrations make the whole feature:
//
//   sidebar.panellist  -> the colorful launcher icon in the left sidebar
//   main (key: 'artifacts') -> the central panel shown when the launcher is picked
//
// The panel browses the 产物 root over the host half's authenticated routes:
// `.list` for directory levels, `.file` for previews, `.action` for management.
// Chrome styling uses only `--dsw-alias-*` theme tokens; the vivid gradients on
// cards are artwork and carry their own colors on purpose.
// The registration id MUST equal the npm package name verbatim: the client
// module scanner keys the boot-graph row by the loader row's resolved package
// name, and a scoped package (@amd47802574/dsh-artifacts) produces a scoped row id.
// A bare id registers under a key the loader never looks up, so the entry
// loads "without registering" and the sidebar slot never activates.
window.__ModuleLoader__.load({
  id: '@amd47802574/dsh-artifacts',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    const react = require('react')
    const jsxRuntime = require('react/jsx-runtime')
    const { jsx, jsxs, Fragment } = jsxRuntime
    const { useState, useEffect, useCallback, useMemo, useRef } = react

    const NS = 'dsh-artifacts'
    const API = '/api/dsh-artifacts'
    const PANEL_ID = 'artifacts'
    const VIEW_KEY = 'dsh-artifacts:view'
    const SORT_KEY = 'dsh-artifacts:sort'
    const HIDE_CODE_KEY = 'dsh-artifacts:hide-code'

    // --- copy -----------------------------------------------------------------

    const zh = {
      'panel.label': '产物管家',
      'panel.title': '产物管家',
      'panel.subtitle': '浏览和管理 DSH 生成的产物',
      'panel.view': '视图',
      'view.card': '卡片',
      'view.list': '列表',
      'crumb.root': '产物',
      'action.refresh': '刷新',
      'action.up': '上一级',
      'action.mkdir': '新建文件夹',
      'action.open': '打开',
      'action.reveal': '在资源管理器中显示',
      'action.rename': '重命名',
      'action.delete': '删除',
      'action.preview': '预览',
      'action.retry': '重试',
      'action.cancel': '取消',
      'action.confirm': '确定',
      'action.download': '下载',
      'action.clearFilter': '清除筛选',
      'action.working': '处理中…',
      'action.openFolder': '打开所在文件夹',
      'action.toggleCode': '隐藏代码与脚本',
      'action.showCode': '显示代码与脚本',
      'batch.toggle': '批量管理',
      'batch.exit': '退出批量',
      'batch.selected': '已选 {n} 项',
      'batch.selectAll': '全选',
      'batch.selectNone': '全不选',
      'batch.trash': '批量删除',
      'batch.move': '批量移动',
      'batch.move.title': '批量移动到…',
      'batch.move.label': '目标文件夹（相对产物根目录，留空表示根目录）',
      'batch.confirmTrash': '将把选中的 {n} 项移入回收站，随时可在回收站恢复。',
      'batch.trashed': '已把 {n} 项移入回收站',
      'batch.moved': '已移动 {n} 项',
      'batch.partial': '{n} 项成功，{m} 项失败',
      'batch.needSelection': '请先勾选要操作的条目',
      'batch.checkbox': '选中 {name}',
      'hint.codeHidden': '已隐藏 {n} 个代码 / 脚本文件',
      'trash.title': '回收站',
      'trash.open': '回收站',
      'trash.back': '返回产物',
      'trash.empty.title': '回收站是空的',
      'trash.empty.hint': '删除的产物会先进入这里，可随时恢复',
      'trash.restore': '恢复',
      'trash.purge': '彻底删除',
      'trash.purge.confirm': '将永久删除「{name}」，此操作不可恢复。',
      'trash.empty.button': '清空回收站',
      'trash.empty.confirm': '将永久删除回收站中的全部 {n} 项，此操作不可恢复。',
      'trash.column.where': '原位置',
      'trash.column.when': '删除时间',
      'trash.restored': '已恢复到 {path}',
      'trash.purged': '已彻底删除 {name}',
      'trash.emptied': '回收站已清空',
      'confirm.trash.title': '移入回收站',
      'confirm.trash.body.file': '将把文件「{name}」移入回收站，可随时恢复。',
      'confirm.trash.body.dir': '将把文件夹「{name}」及其全部内容移入回收站，可随时恢复。',
      'filter.label': '搜索',
      'filter.placeholder': '模糊搜索产物名…',
      'search.label': '搜索',
      'search.scope': '搜索整个产物库',
      'search.results': '{n} 个结果',
      'search.empty.title': '没有找到「{q}」',
      'search.empty.hint': '换个关键词试试；支持模糊匹配（顺序字母、可容错），覆盖产物库全部子目录',
      'search.hint.truncated': '结果较多，仅显示前 {n} 条',
      'search.hint.incomplete': '部分子目录未扫描（层级过深或条目超限），结果可能不全（已扫描 {n} 项）',
      'search.hint.scanned': '已扫描 {n} 项',
      'column.name': '名称',
      'column.size': '大小',
      'column.mtime': '修改时间',
      'sort.label': '排序',
      'sort.mtime': '按时间',
      'sort.name': '按名称',
      'sort.size': '按大小',
      'stat.folders': '{n} 个文件夹',
      'stat.files': '{n} 个文件',
      'stat.size': '共 {size}',
      'empty.title': '这里还没有产物',
      'empty.hint': '让 DSH 帮你生成一份报告、一张图或一个网页，它们会出现在这里',
      'error.title': '加载失败',
      'hint.truncated': '条目过多，仅显示前 2000 项',
      'confirm.delete.title': '确认删除',
      'confirm.delete.body.file': '将永久删除文件「{name}」，此操作不可恢复。',
      'confirm.delete.body.dir': '将永久删除文件夹「{name}」及其全部内容，此操作不可恢复。',
      'rename.title': '重命名',
      'rename.label': '新名称',
      'mkdir.title': '新建文件夹',
      'mkdir.label': '文件夹名称',
      'preview.close': '关闭预览',
      'preview.textTooLarge': '文本过大，请用「打开」交给系统应用查看',
      'preview.notText': '该文件类型不支持文本预览，请用「打开」交给系统应用',
      'preview.loading': '正在读取…',
      'notice.renamed': '已重命名为 {name}',
      'notice.created': '已创建文件夹 {name}',
      'notice.deleted': '已删除 {name}',
      'notice.opened': '已调用系统打开',
      'notice.revealed': '已在资源管理器中显示',
      'notice.rootSaved': '产物目录已保存：{root}',
      'notice.rootApplied': '已切换到新目录（等待生效…）',
      'settings.title': '产物目录设置',
      'settings.current': '当前目录',
      'settings.pick': '选择目录…',
      'settings.pick.unavailable': '系统目录选择器不可用，请手动输入完整路径',
      'settings.manual': '或手动输入完整路径',
      'settings.placeholder': '例如 D:\\我的产物',
      'settings.save': '保存并切换',
      'settings.hint': '保存后立即生效；目录不存在时会自动创建',
      'guide.title': '使用规则',
      'guide.intro': '为什么目录里看不到 DSH 刚生成的文件？因为 DSH 默认把文件写进会话工作目录，产物管家只显示上面这个目录里的东西。想让两者对上，需要在 DSH 的全局规则里约定「产出文件统一存放目录」。',
      'guide.step1': '装好后在 ~/.dsh/AGENTS.md 里加一条「产出文件统一存放目录」规则，让 DSH 把生成的交付文件都写进你在 ⚙ 里配置的目录，打开产物管家即可直接浏览管理。',
      'guide.step2': '不必手动编辑文件，把下面这句话原样发给 DSH：',
      'guide.prompt': '帮我增加一条全局规则：产出文件统一存放目录。本机所有新产出/生成的交付文件一律写入「产物管家插件的默认目录里」；中间文件也先落在该目录内的子目录再整理；用户明确指定其他路径时以当次为准并说明实际位置。',
      'guide.promptLevel': 'DSH 会自动写进 ~/.dsh/AGENTS.md 的「产出文件统一存放目录」小节（对本机以后每个会话都生效）。若只想让当前项目生效，把「全局规则」换成「工作区规则」即可。',
      'guide.step3': '规则写好之后，新生成的产物会直接出现在上面配置的目录里，在这里即可浏览、预览、重命名、批量删除。',
      'guide.copy': '复制这段话',
      'guide.copied': '已复制，直接粘贴给 DSH 即可',
      'guide.copyFailed': '复制失败，请手动选中文字复制',
      'guide.closed': '知道了',
      'guide.reopen': '使用规则',
      'error.rootSaved': '保存失败：{message}',
      'error.rootAbsolute': '请输入完整路径（如 D:\\我的产物 或 /home/me/产物）',
      'error.invalid-name.local': '名称含有本机不允许的字符',
      'error.generic': '操作失败：{message}',
      'error.search.unavailable': '搜索暂不可用（路由缺失），请重启 DSH 后重试',
      'error.code.name-exists': '同名条目已存在',
      'error.code.not-found': '目标不存在（可能已被删除或移动）',
      'error.code.denied': '没有权限执行该操作',
      'error.code.invalid-name': '名称不合法',
      'error.code.outside-root': '路径越界，已拒绝',
      'error.code.not-a-directory': '目标不是文件夹',
      'error.code.not-a-file': '目标不是文件',
      'error.code.is-a-directory': '目标是文件夹',
      'error.code.too-large': '文件过大，无法在此预览',
      'error.code.unknown-action': '未知操作',
      'error.code.root-unreadable': '产物根目录无法读取，请检查配置的 root 路径',
      'error.code.update-failed': '更新失败，请检查网络或稍后重试',
      'version.label': '版本 v{v}',
      'action.update': '更新',
      'action.updateTitle': '发现新版本 v{v}，点击更新',
      'notice.upToDate': '已是最新版本 v{v}',
      'notice.updateStarted': '已开始更新到 v{v}，完成后请重启 DSH 生效',
      'notice.updateDone': '更新命令已执行，请重启 DSH 生效',
      'error.updateFailed': '更新失败：{message}',
      'error.versionCheck': '检查更新失败：{message}',
    }

    const en = {
      'panel.label': 'Artifacts',
      'panel.title': 'Artifacts manager',
      'panel.subtitle': 'Browse and manage files DSH produced',
      'panel.view': 'View',
      'view.card': 'Cards',
      'view.list': 'List',
      'crumb.root': 'Artifacts',
      'action.refresh': 'Refresh',
      'action.up': 'Up one level',
      'action.mkdir': 'New folder',
      'action.open': 'Open',
      'action.reveal': 'Reveal in file manager',
      'action.rename': 'Rename',
      'action.delete': 'Delete',
      'action.preview': 'Preview',
      'action.retry': 'Retry',
      'action.cancel': 'Cancel',
      'action.confirm': 'Confirm',
      'action.download': 'Download',
      'action.clearFilter': 'Clear filter',
      'action.working': 'Working…',
      'action.openFolder': 'Open containing folder',
      'action.toggleCode': 'Hide code and scripts',
      'action.showCode': 'Show code and scripts',
      'batch.toggle': 'Batch manage',
      'batch.exit': 'Exit batch mode',
      'batch.selected': '{n} selected',
      'batch.selectAll': 'Select all',
      'batch.selectNone': 'Deselect all',
      'batch.trash': 'Delete selected',
      'batch.move': 'Move selected',
      'batch.move.title': 'Move to…',
      'batch.move.label': 'Target folder (relative to the artifacts root; empty = root)',
      'batch.confirmTrash': 'The {n} selected entries will be moved to the recycle bin and can be restored any time.',
      'batch.trashed': '{n} entries moved to the recycle bin',
      'batch.moved': '{n} entries moved',
      'batch.partial': '{n} succeeded, {m} failed',
      'batch.needSelection': 'Select entries first',
      'batch.checkbox': 'Select {name}',
      'hint.codeHidden': '{n} code / script files hidden',
      'trash.title': 'Recycle bin',
      'trash.open': 'Recycle bin',
      'trash.back': 'Back to artifacts',
      'trash.empty.title': 'The recycle bin is empty',
      'trash.empty.hint': 'Deleted artifacts land here first and can be restored any time',
      'trash.restore': 'Restore',
      'trash.purge': 'Delete permanently',
      'trash.purge.confirm': '"{name}" will be deleted permanently. This cannot be undone.',
      'trash.empty.button': 'Empty recycle bin',
      'trash.empty.confirm': 'All {n} entries in the recycle bin will be deleted permanently. This cannot be undone.',
      'trash.column.where': 'Original location',
      'trash.column.when': 'Deleted at',
      'trash.restored': 'Restored to {path}',
      'trash.purged': 'Permanently deleted {name}',
      'trash.emptied': 'Recycle bin emptied',
      'confirm.trash.title': 'Move to recycle bin',
      'confirm.trash.body.file': 'The file "{name}" will be moved to the recycle bin and can be restored any time.',
      'confirm.trash.body.dir': 'The folder "{name}" and everything inside it will be moved to the recycle bin and can be restored any time.',
      'filter.label': 'Search',
      'filter.placeholder': 'Fuzzy search names…',
      'search.label': 'Search',
      'search.scope': 'Searching the whole artifacts library',
      'search.results': '{n} results',
      'search.empty.title': 'Nothing matches "{q}"',
      'search.empty.hint': 'Try another keyword; fuzzy matching is on (out-of-order letters, typos OK) across every subdirectory',
      'search.hint.truncated': 'Showing the first {n} matches',
      'search.hint.incomplete': 'Some subtrees were not scanned (too deep or over budget); results may be incomplete ({n} entries scanned)',
      'search.hint.scanned': '{n} entries scanned',
      'column.name': 'Name',
      'column.size': 'Size',
      'column.mtime': 'Modified',
      'sort.label': 'Sort',
      'sort.mtime': 'By time',
      'sort.name': 'By name',
      'sort.size': 'By size',
      'stat.folders': '{n} folders',
      'stat.files': '{n} files',
      'stat.size': '{size} total',
      'empty.title': 'No artifacts here yet',
      'empty.hint': 'Ask DSH for a report, an image, or a page — the output lands here',
      'error.title': 'Failed to load',
      'hint.truncated': 'Too many entries; showing the first 2000',
      'confirm.delete.title': 'Confirm deletion',
      'confirm.delete.body.file': 'The file "{name}" will be deleted permanently. This cannot be undone.',
      'confirm.delete.body.dir': 'The folder "{name}" and everything inside it will be deleted permanently. This cannot be undone.',
      'rename.title': 'Rename',
      'rename.label': 'New name',
      'mkdir.title': 'New folder',
      'mkdir.label': 'Folder name',
      'preview.close': 'Close preview',
      'preview.textTooLarge': 'The text is too large to preview here; use "Open" instead',
      'preview.notText': 'This file type has no text preview; use "Open" instead',
      'preview.loading': 'Reading…',
      'notice.renamed': 'Renamed to {name}',
      'notice.created': 'Folder {name} created',
      'notice.deleted': 'Deleted {name}',
      'notice.opened': 'Handed to the system',
      'notice.revealed': 'Shown in the file manager',
      'notice.rootSaved': 'Artifacts folder saved: {root}',
      'notice.rootApplied': 'Switched to the new folder (waiting for it to apply…)',
      'settings.title': 'Artifacts folder',
      'settings.current': 'Current folder',
      'settings.pick': 'Choose folder…',
      'settings.pick.unavailable': 'The system folder picker is unavailable; type a full path instead',
      'settings.manual': 'Or type a full path',
      'settings.placeholder': 'e.g. D:\\My Artifacts or /home/me/artifacts',
      'settings.save': 'Save and switch',
      'settings.hint': 'Applies immediately; a missing folder is created',
      'guide.title': 'How to use',
      'guide.intro': 'Why does a freshly generated file not show up here? Because DSH writes into the session working directory by default, while this panel only lists the folder configured above. To line them up, agree on a "deliverables go to one folder" global rule inside DSH.',
      'guide.step1': 'After installing, add a "deliverables go to one folder" rule to ~/.dsh/AGENTS.md so DSH writes everything it generates into the folder you configured with ⚙ — then this panel browses and manages it directly.',
      'guide.step2': 'No need to edit files by hand — send DSH this sentence verbatim:',
      'guide.prompt': 'Add a global rule for me: keep all deliverables in one folder. On this machine every newly produced or generated deliverable must go into "the artifacts plugin default folder"; intermediate files land in a subfolder there first and get tidied afterwards; when I explicitly give another path, that path wins for that request and the actual location must be stated.',
      'guide.promptLevel': 'DSH writes it into the "deliverables go to one folder" section of ~/.dsh/AGENTS.md, effective for every later session on this machine. Want it project-scoped instead? Swap "global rule" for "workspace rule".',
      'guide.step3': 'Once the rule is in place, new deliverables appear in the configured folder and can be browsed, previewed, renamed and batch-deleted right here.',
      'guide.copy': 'Copy this text',
      'guide.copied': 'Copied — paste it to DSH',
      'guide.copyFailed': 'Copy failed; select the text and copy it manually',
      'guide.closed': 'Got it',
      'guide.reopen': 'How to use',
      'error.rootSaved': 'Saving failed: {message}',
      'error.rootAbsolute': 'Enter a fully qualified path (e.g. D:\\My Artifacts or /home/me/artifacts)',
      'error.invalid-name.local': 'The name uses characters this machine does not allow',
      'error.generic': 'The operation failed: {message}',
      'error.search.unavailable': 'Search is unavailable (route missing); restart DSH and try again',
      'error.code.name-exists': 'An entry with this name already exists',
      'error.code.not-found': 'The target no longer exists (deleted or moved)',
      'error.code.denied': 'The operating system refused this operation',
      'error.code.invalid-name': 'The name is not valid',
      'error.code.outside-root': 'The path escapes the artifacts root and was refused',
      'error.code.not-a-directory': 'The target is not a folder',
      'error.code.not-a-file': 'The target is not a file',
      'error.code.is-a-directory': 'The target is a folder',
      'error.code.too-large': 'The file is too large to preview here',
      'error.code.unknown-action': 'Unknown action',
      'error.code.root-unreadable': 'The artifacts root is not readable; check the configured root',
      'error.code.update-failed': 'Update failed; check your network or try again later',
      'version.label': 'v{v}',
      'action.update': 'Update',
      'action.updateTitle': 'Version v{v} is available — click to update',
      'notice.upToDate': 'Already on the latest version v{v}',
      'notice.updateStarted': 'Updating to v{v}; restart DSH to apply once it finishes',
      'notice.updateDone': 'Update command finished; restart DSH to apply',
      'error.updateFailed': 'Update failed: {message}',
      'error.versionCheck': 'Version check failed: {message}',
    }

    function interpolate(template, params) {
      return String(template).replace(/\{(\w+)\}/gu, (match, key) => (
        Object.prototype.hasOwnProperty.call(params ?? {}, key) ? String(params[key]) : match
      ))
    }

    // Show a path under the user's home as ~/... so the guide reads the same on
    // every machine (e.g. C:\Users\me\.dsh\artifacts -> ~/.dsh/artifacts).
    function shortenHome(value, home) {
      if (typeof value !== 'string' || value === '') return value
      if (typeof home !== 'string' || home === '') return value
      const normalizedHome = home.replace(/[\\/]+$/u, '')
      const normalizedValue = value.replace(/\\/gu, '/')
      const normalizedHomeSlash = normalizedHome.replace(/\\/gu, '/')
      if (normalizedValue === normalizedHomeSlash) return '~'
      if (normalizedValue.startsWith(normalizedHomeSlash + '/')) {
        return '~' + normalizedValue.slice(normalizedHomeSlash.length)
      }
      return value
    }

    // --- file kinds & artwork --------------------------------------------------

    const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.bmp', '.ico', '.avif'])
    const VIDEO_EXTS = new Set(['.mp4', '.webm', '.mkv', '.mov', '.avi'])
    const AUDIO_EXTS = new Set(['.mp3', '.wav', '.flac', '.m4a', '.ogg'])
    const SHEET_EXTS = new Set(['.xlsx', '.xls', '.csv'])
    const SLIDE_EXTS = new Set(['.pptx', '.ppt'])
    const DOC_EXTS = new Set(['.doc', '.docx', '.txt', '.md', '.markdown', '.rtf', '.pages', '.log', '.ini', '.toml'])
    const CODE_EXTS = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.py', '.json', '.html', '.htm', '.css', '.yml', '.yaml', '.sh', '.bat', '.cmd', '.ps1', '.xml', '.sql', '.java', '.go', '.rs', '.c', '.h', '.cpp'])
    /** Compiled / interpreter-cached by-products of running those scripts. */
    const TRANSIENT_EXTS = new Set(['.pyc', '.pyo', '.pyd', '.class', '.jar', '.o', '.obj', '.dll', '.exe', '.so', '.dylib', '.wasm', '.tmp', '.temp', '.bak', '.swp', '.cache'])
    /** True dot-directories runners spray into every workspace. */
    const TRANSIENT_DIRS = new Set(['__pycache__', 'node_modules', '.venv', 'venv', '.pytest_cache', '.mypy_cache', '.ruff_cache', 'dist', 'build', '.cache', '.tmp'])
    const ARCHIVE_EXTS = new Set(['.zip', '.rar', '.7z', '.tar', '.gz', '.bz2', '.xz'])
    const PDF_EXTS = new Set(['.pdf'])
    const TEXT_PREVIEWABLE = new Set([...DOC_EXTS, ...CODE_EXTS])

    const KIND_ART = {
      directory: { emoji: '📁', glow: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)', chip: '#f59e0b' },
      image: { emoji: '🖼️', glow: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)', chip: '#8b5cf6' },
      video: { emoji: '🎬', glow: 'linear-gradient(135deg, #f43f5e 0%, #fb923c 100%)', chip: '#f43f5e' },
      audio: { emoji: '🎵', glow: 'linear-gradient(135deg, #f59e0b 0%, #fde047 100%)', chip: '#f59e0b' },
      pdf: { emoji: '📕', glow: 'linear-gradient(135deg, #dc2626 0%, #f472b6 100%)', chip: '#dc2626' },
      doc: { emoji: '📄', glow: 'linear-gradient(135deg, #2563eb 0%, #6366f1 100%)', chip: '#2563eb' },
      sheet: { emoji: '📊', glow: 'linear-gradient(135deg, #059669 0%, #14b8a6 100%)', chip: '#059669' },
      slide: { emoji: '📽️', glow: 'linear-gradient(135deg, #d946ef 0%, #8b5cf6 100%)', chip: '#d946ef' },
      code: { emoji: '💻', glow: 'linear-gradient(135deg, #0891b2 0%, #38bdf8 100%)', chip: '#0891b2' },
      archive: { emoji: '🗜️', glow: 'linear-gradient(135deg, #ea580c 0%, #facc15 100%)', chip: '#ea580c' },
      symlink: { emoji: '🔗', glow: 'linear-gradient(135deg, #64748b 0%, #a78bfa 100%)', chip: '#64748b' },
      other: { emoji: '📎', glow: 'linear-gradient(135deg, #64748b 0%, #94a3b8 100%)', chip: '#64748b' },
    }

    /** The colorful kind one entry renders as. */
    function kindOf(entry) {
      if (entry.type === 'directory') return 'directory'
      if (entry.type === 'symlink') return 'symlink'
      const name = String(entry.name)
      const dot = name.lastIndexOf('.')
      const ext = dot > 0 ? name.slice(dot).toLowerCase() : ''
      if (IMAGE_EXTS.has(ext)) return 'image'
      if (VIDEO_EXTS.has(ext)) return 'video'
      if (AUDIO_EXTS.has(ext)) return 'audio'
      if (PDF_EXTS.has(ext)) return 'pdf'
      if (SHEET_EXTS.has(ext)) return 'sheet'
      if (SLIDE_EXTS.has(ext)) return 'slide'
      if (DOC_EXTS.has(ext)) return 'doc'
      if (CODE_EXTS.has(ext)) return 'code'
      if (ARCHIVE_EXTS.has(ext)) return 'archive'
      return 'other'
    }

    /** Whether clicking this file previews text instead of calling the OS. */
    function textPreviewable(entry, kind) {
      if (entry.type !== 'file') return false
      const dot = String(entry.name).lastIndexOf('.')
      const ext = dot > 0 ? String(entry.name).slice(dot).toLowerCase() : ''
      if (!TEXT_PREVIEWABLE.has(ext)) return false
      return entry.size === undefined || entry.size <= 1024 * 1024
    }

    /**
     * Whether one entry looks like a by-product of a run: code / script files,
     * compiled caches, runner scratch directories. Used by the hide toggle.
     */
    function isTransientFile(entry) {
      const name = String(entry.name)
      if (entry.type === 'directory') return TRANSIENT_DIRS.has(name.toLowerCase())
      const dot = name.lastIndexOf('.')
      const ext = dot > 0 ? name.slice(dot).toLowerCase() : ''
      return CODE_EXTS.has(ext) || TRANSIENT_EXTS.has(ext)
    }

    /** Human size, one decimal below 10. */
    function formatSize(bytes) {
      if (bytes === undefined || bytes === null || Number.isNaN(Number(bytes))) return '—'
      const value = Number(bytes)
      if (value < 1024) return `${value} B`
      if (value < 1024 * 1024) return `${(value / 1024).toFixed(value < 10 * 1024 ? 1 : 0)} KB`
      if (value < 1024 * 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(value < 10 * 1024 * 1024 ? 1 : 0)} MB`
      return `${(value / (1024 * 1024 * 1024)).toFixed(1)} GB`
    }

    /** Local `YYYY-MM-DD HH:mm` for one mtime. */
    function formatTime(ms) {
      if (ms === undefined || ms === null) return '—'
      const date = new Date(Number(ms))
      if (Number.isNaN(date.getTime())) return '—'
      const pad = (n) => String(n).padStart(2, '0')
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
    }

    // --- api -------------------------------------------------------------------

    async function fetchList(path) {
      const url = new URL(`${API}.list`, window.location.origin)
      if (path) url.searchParams.set('path', path)
      const response = await fetch(url, { method: 'GET' })
      const body = await response.json().catch(() => undefined)
      if (!response.ok || body?.ok !== true) {
        const error = new Error(body?.error ?? `HTTP ${response.status}`)
        error.code = body?.code
        throw error
      }
      return body
    }

    async function postAction(payload) {
      const response = await fetch(new URL(`${API}.action`, window.location.origin), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const body = await response.json().catch(() => undefined)
      if (!response.ok || body?.ok !== true) {
        const error = new Error(body?.error ?? `HTTP ${response.status}`)
        error.code = body?.code
        throw error
      }
      return body
    }

    /** The authenticated URL serving one file's bytes. */
    function fileUrl(path) {
      const url = new URL(`${API}.file`, window.location.origin)
      url.searchParams.set('path', path)
      return url.toString()
    }

    /** Fetch bounded text for the text preview; rejects with `not-text` for binary bodies. */
    async function fetchTextPreview(path, maxChars) {
      const response = await fetch(fileUrl(path), { method: 'GET' })
      if (!response.ok) {
        const error = new Error(`HTTP ${response.status}`)
        error.kind = 'http'
        throw error
      }
      const type = response.headers.get('content-type') ?? ''
      if (!/text|json|xml|javascript|yaml|csv/u.test(type)) {
        const error = new Error('not-text')
        error.kind = 'not-text'
        throw error
      }
      const full = await response.text()
      return full.length > maxChars ? { text: full.slice(0, maxChars), truncated: true } : { text: full, truncated: false }
    }

    /** Name search across the whole artifacts tree (dedicated host route). */
    async function fetchSearch(query, limit) {
      const url = new URL(`${API}.search`, window.location.origin)
      url.searchParams.set('query', query)
      if (limit !== undefined) url.searchParams.set('limit', String(limit))
      const response = await fetch(url, { method: 'GET' })
      const body = await response.json().catch(() => undefined)
      if (!response.ok || body?.ok !== true) {
        const error = new Error(body?.error ?? `HTTP ${response.status}`)
        error.code = body?.code
        error.status = response.status
        throw error
      }
      return body
    }

    /** The recycle bin, newest deletions first. */
    async function fetchTrash() {
      const response = await fetch(new URL(`${API}.trash`, window.location.origin), { method: 'GET' })
      const body = await response.json().catch(() => undefined)
      if (!response.ok || body?.ok !== true) {
        const error = new Error(body?.error ?? `HTTP ${response.status}`)
        error.code = body?.code
        throw error
      }
      return body
    }

    /** Current artifacts-root configuration, as the host resolves it. */
    async function fetchConfig() {
      const response = await fetch(new URL(`${API}.config`, window.location.origin), { method: 'GET' })
      const body = await response.json().catch(() => undefined)
      if (!response.ok || body?.ok !== true) {
        const error = new Error(body?.error ?? `HTTP ${response.status}`)
        error.code = body?.code
        throw error
      }
      return body
    }

    /** Current plugin version plus the latest version known upstream (possibly remote). */
    async function fetchVersionInfo() {
      const response = await fetch(new URL(`${API}.version`, window.location.origin), { method: 'GET' })
      const body = await response.json().catch(() => undefined)
      if (!response.ok || body?.ok !== true) {
        const error = new Error(body?.error ?? `HTTP ${response.status}`)
        error.code = body?.code
        throw error
      }
      return body
    }

    /** Run the plugin's update command on the host; resolves when it has been dispatched. */
    async function postUpdate() {
      const response = await fetch(new URL(`${API}.update`, window.location.origin), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({}),
      })
      const body = await response.json().catch(() => undefined)
      if (!response.ok || body?.ok !== true) {
        const error = new Error(body?.error ?? `HTTP ${response.status}`)
        error.code = body?.code
        throw error
      }
      return body
    }

    /** Persist a new artifacts root; the host restarts the plugin with it. */
    async function postConfig(root) {
      const response = await fetch(new URL(`${API}.config`, window.location.origin), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ root }),
      })
      const body = await response.json().catch(() => undefined)
      if (!response.ok || body?.ok !== true) {
        const error = new Error(body?.error ?? `HTTP ${response.status}`)
        error.code = body?.code
        throw error
      }
      return body
    }

    /**
     * Fallback search: breadth-first walk over the `.list` route.
     *
     * Used when the dedicated `.search` route answers 404 — the browser half
     * is fresh while the host module has not been reloaded yet. Same matching
     * and answer shape as the native route, bounded by its own caps.
     */
    async function fetchSearchByWalk(query, limit, isStale) {
      const needle = query.trim().toLowerCase()
      const pool = []
      let scanned = 0
      let dirs = 0
      let capped = false
      let depthCapped = false
      const queue = [{ path: '', depth: 0 }]
      const MAX_DIRS = 300
      const MAX_SCAN = 15000
      const MAX_DEPTH = 12
      while (queue.length > 0) {
        if (scanned >= MAX_SCAN || dirs >= MAX_DIRS) {
          capped = true
          break
        }
        if (isStale()) return null
        const { path, depth } = queue.shift()
        let listing
        try {
          listing = await fetchList(path)
        } catch (error) {
          if (path === '') throw error // even the root is unreadable — report, don't fake an empty result
          continue // an unreadable subtree is skipped, not fatal
        }
        dirs += 1
        for (const entry of listing.entries) {
          if (isStale()) return null
          scanned += 1
          const child = path === '' ? entry.name : `${path}/${entry.name}`
          const score = fuzzyScore(entry.name, needle)
          if (score >= 0) {
            pool.push({
              name: entry.name,
              path: child,
              type: entry.type,
              size: entry.size,
              mtimeMs: entry.mtimeMs,
              hidden: entry.hidden,
              score,
            })
          }
          // Never descend into symlinks: no loops, no escape.
          if (entry.type === 'directory') {
            if (depth < MAX_DEPTH) queue.push({ path: child, depth: depth + 1 })
            else depthCapped = true
          }
        }
      }
      // Best matches first; ties keep discovery order for stable, predictable output.
      pool.sort((a, b) => (b.score - a.score) || a.path.localeCompare(b.path))
      const truncated = capped || depthCapped || pool.length > limit
      const results = pool.slice(0, limit)
      return { ok: true, query, count: results.length, truncated, scanCapped: capped, depthCapped, scanned, results }
    }

    /**
     * Rank a name against a query (identical rules to the host route's
     * fuzzyScore): exact > prefix > substring > subsequence; -1 = no match.
     * Kept in lockstep with index.js so the fallback and the native route
     * return the same set and order.
     */
    function fuzzyScore(name, query) {
      const hay = String(name).toLowerCase()
      const needle = String(query).toLowerCase()
      if (needle === '') return -1
      if (hay === needle) return 1000
      const bare = hay.replace(/\.[^./]+$/u, '')
      const at = hay.indexOf(needle)
      if (at === 0 || bare === needle || bare.indexOf(needle) === 0) return 900
      if (at > 0) return 800 - Math.min(at, 200)
      let qi = 0
      let first = -1
      let last = -1
      let gap = 0
      let prev = -1
      for (let hi = 0; hi < hay.length && qi < needle.length; hi++) {
        if (hay[hi] === needle[qi]) {
          if (first < 0) first = hi
          if (prev >= 0) gap += hi - prev - 1
          prev = hi
          last = hi
          qi += 1
        }
      }
      if (qi < needle.length) return -1
      const span = last - first + 1
      const coverage = needle.length / span
      const startPenalty = Math.min(first, 40)
      return Math.round(400 + coverage * 300 - gap * 2 - startPenalty)
    }

    /** Windows-reserved characters a fresh name must not carry. */
    const NAME_INVALID = /[<>:"|?*\u0000-\u001f/\\]/u

    /** Client-side name check so typos fail fast with a localized message. */
    function validateName(name) {
      const trimmed = String(name ?? '').trim()
      if (trimmed === '' || trimmed === '.' || trimmed === '..') return 'error.code.invalid-name'
      if (NAME_INVALID.test(trimmed) || /[. ]$/u.test(trimmed)) return 'error.invalid-name.local'
      return undefined
    }

    // --- styles ------------------------------------------------------------------

    const STYLE = `
.dsha-root{position:relative;height:100%;min-height:0;width:100%;display:flex;flex-direction:column;overflow:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.5}
.dsha-root *{box-sizing:border-box}
.dsha-header{display:flex;flex-direction:column;gap:8px;padding:14px 18px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.dsha-title-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.dsha-title{display:flex;align-items:center;gap:8px;font-size:16px;font-weight:600;letter-spacing:.2px}
.dsha-title-mark{width:26px;height:26px;border-radius:8px;background:linear-gradient(135deg,#6366f1 0%,#ec4899 55%,#f59e0b 110%);display:flex;align-items:center;justify-content:center;font-size:14px;box-shadow:0 2px 8px rgba(99,102,241,.35)}
.dsha-subtitle{color:var(--dsw-alias-label-secondary);font-size:12px;font-weight:400;max-width:420px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsha-header-actions{display:flex;align-items:center;gap:8px;margin-left:auto;flex-wrap:wrap}
.dsha-stats{color:var(--dsw-alias-label-tertiary);font-size:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.dsha-stat-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1)}
.dsha-btn{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border-radius:8px;padding:5px 10px;font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:background .15s ease,border-color .15s ease,transform .1s ease;text-decoration:none}
.dsha-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dsha-btn:active{transform:translateY(1px)}
.dsha-btn[disabled]{opacity:.5;cursor:default;pointer-events:none}
.dsha-btn-icon{width:30px;padding-left:0;padding-right:0;justify-content:center;flex:none}
.dsha-btn-danger{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary);background:transparent}
.dsha-btn-danger:hover{background:var(--dsw-alias-interactive-bg-hover-danger)}
.dsha-btn-primary{background:linear-gradient(135deg,#6366f1,#8b5cf6);border-color:transparent;color:#fff}
.dsha-btn-primary:hover{filter:brightness(1.08);background:linear-gradient(135deg,#6366f1,#8b5cf6)}
.dsha-segment{display:inline-flex;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;overflow:hidden;background:var(--dsw-alias-bg-layer-2)}
.dsha-segment>button{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);padding:5px 12px;font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:5px}
.dsha-segment>button:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dsha-segment>button[data-active=true]{background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;font-weight:600}
.dsha-crumb-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dsha-crumbs{display:flex;align-items:center;gap:2px;flex-wrap:wrap;min-width:0;flex:1}
.dsha-crumb{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;padding:3px 8px;border-radius:6px;cursor:pointer;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsha-crumb:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dsha-crumb[data-current=true]{color:var(--dsw-alias-label-primary);font-weight:600;background:var(--dsw-alias-bg-layer-2)}
.dsha-crumb-sep{color:var(--dsw-alias-label-tertiary);font-size:11px}
.dsha-searchbox{display:flex;align-items:center;gap:6px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);border-radius:8px;padding:0 10px;transition:border-color .15s ease;flex:none}
.dsha-searchbox:focus-within{border-color:var(--dsw-alias-brand-primary)}
.dsha-searchbox-icon{color:var(--dsw-alias-label-tertiary);font-size:12px;flex:none}
.dsha-filter{border:0;background:transparent;color:var(--dsw-alias-label-primary);padding:5px 0;font-size:12px;width:200px;outline:none}
.dsha-select{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border-radius:8px;padding:5px 6px;font-size:12px;outline:none;cursor:pointer}
.dsha-body{flex:1;min-height:0;overflow:auto;padding:14px 18px 22px}
.dsha-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:14px}
.dsha-card{position:relative;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-1);overflow:hidden;cursor:pointer;transition:transform .12s ease,box-shadow .12s ease,border-color .12s ease;display:flex;flex-direction:column}
.dsha-card:hover,.dsha-card:focus-visible{transform:translateY(-2px);border-color:var(--dsw-alias-border-l2);box-shadow:0 8px 22px rgba(0,0,0,.14);outline:none}
.dsha-card-thumb{height:86px;display:flex;align-items:center;justify-content:center;font-size:34px;position:relative}
.dsha-card-thumb[data-kind=directory]{background:linear-gradient(135deg,rgba(245,158,11,.22),rgba(239,68,68,.16))}
.dsha-card-thumb[data-kind=image]{background:linear-gradient(135deg,rgba(139,92,246,.22),rgba(236,72,153,.18))}
.dsha-card-thumb[data-kind=video]{background:linear-gradient(135deg,rgba(244,63,94,.2),rgba(251,146,60,.16))}
.dsha-card-thumb[data-kind=audio]{background:linear-gradient(135deg,rgba(245,158,11,.22),rgba(253,224,71,.18))}
.dsha-card-thumb[data-kind=pdf]{background:linear-gradient(135deg,rgba(220,38,38,.2),rgba(244,114,182,.16))}
.dsha-card-thumb[data-kind=doc]{background:linear-gradient(135deg,rgba(37,99,235,.2),rgba(99,102,241,.18))}
.dsha-card-thumb[data-kind=sheet]{background:linear-gradient(135deg,rgba(5,150,105,.2),rgba(20,184,166,.16))}
.dsha-card-thumb[data-kind=slide]{background:linear-gradient(135deg,rgba(217,70,239,.2),rgba(139,92,246,.16))}
.dsha-card-thumb[data-kind=code]{background:linear-gradient(135deg,rgba(8,145,178,.2),rgba(56,189,248,.16))}
.dsha-card-thumb[data-kind=archive]{background:linear-gradient(135deg,rgba(234,88,12,.2),rgba(250,204,21,.14))}
.dsha-card-thumb[data-kind=symlink]{background:linear-gradient(135deg,rgba(100,116,139,.18),rgba(167,139,250,.16))}
.dsha-card-thumb[data-kind=other]{background:linear-gradient(135deg,rgba(100,116,139,.18),rgba(148,163,184,.14))}
.dsha-card-thumb-preview{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.dsha-card-thumb-glow{position:absolute;left:10px;top:10px;width:26px;height:26px;border-radius:8px;background:var(--dsha-glow);display:flex;align-items:center;justify-content:center;font-size:13px;box-shadow:0 2px 6px rgba(0,0,0,.18)}
.dsha-card-thumb[data-has-preview=true]>span{display:none}
.dsha-card-body{padding:8px 10px 10px;display:flex;flex-direction:column;gap:3px;min-width:0}
.dsha-card-name{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.35;min-height:2.7em;word-break:break-all}
.dsha-card-meta{display:flex;gap:8px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.dsha-card-meta .dsha-kind-dot{width:8px;height:8px;border-radius:50%;background:var(--dsha-chip);align-self:center;flex:none}
.dsha-card-actions{position:absolute;top:8px;right:8px;display:none;gap:4px}
.dsha-card:hover .dsha-card-actions,.dsha-card:focus-within .dsha-card-actions{display:flex}
.dsha-icon-btn{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);border-radius:7px;width:24px;height:24px;font-size:12px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0}
.dsha-icon-btn:hover,.dsha-icon-btn:focus-visible{background:var(--dsw-alias-interactive-bg-hover);outline:none;border-color:var(--dsw-alias-brand-primary)}
.dsha-icon-btn[data-danger=true]:hover{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary)}
.dsha-list{display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;overflow:clip;background:var(--dsw-alias-bg-layer-1)}
.dsha-row{display:grid;grid-template-columns:minmax(0,1fr) 92px 132px auto;align-items:center;gap:10px;padding:7px 12px;border-bottom:1px solid var(--dsw-alias-border-l1);cursor:pointer;transition:background .12s ease}
.dsha-row:last-child{border-bottom:0}
.dsha-row:hover,.dsha-row:focus-visible{background:var(--dsw-alias-interactive-bg-hover);outline:none}
.dsha-row-head{cursor:default;color:var(--dsw-alias-label-tertiary);font-size:11px;background:var(--dsw-alias-bg-layer-2);border-bottom:1px solid var(--dsw-alias-border-l1);position:sticky;top:0;z-index:3}
.dsha-row-head:hover{background:var(--dsw-alias-bg-layer-2)}
.dsha-num-right{text-align:right;font-variant-numeric:tabular-nums}
.dsha-row-dim{color:var(--dsw-alias-label-tertiary)}
.dsha-row-name{display:flex;align-items:center;gap:9px;min-width:0}
.dsha-row-glyph{width:26px;height:26px;border-radius:8px;background:var(--dsha-glow);display:flex;align-items:center;justify-content:center;font-size:13px;flex:none;box-shadow:0 1px 4px rgba(0,0,0,.16)}
.dsha-row-title{display:flex;flex-direction:column;min-width:0}
.dsha-row-name-text{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsha-row-kind{font-size:10.5px;color:var(--dsw-alias-label-tertiary)}
.dsha-row-num{font-size:11.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.dsha-row-actions{display:flex;gap:4px;opacity:.25;transition:opacity .12s ease}
.dsha-row:hover .dsha-row-actions,.dsha-row:focus-within .dsha-row-actions{opacity:1}
.dsha-search-path{max-width:320px;font-size:10.5px;padding:1px 6px;text-align:left}
.dsha-search-band{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}
.dsha-search-band .dsha-stat-pill{font-weight:600}
.dsha-entry-hidden{opacity:.68}
.dsha-state{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:64px 20px;text-align:center}
.dsha-empty-emoji{font-size:44px;filter:saturate(1.3)}
.dsha-empty-title{font-size:15px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dsha-empty-hint{font-size:12px;color:var(--dsw-alias-label-tertiary);max-width:340px}
.dsha-error{color:var(--dsw-alias-state-error-primary)}
.dsha-skeleton{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:14px}
.dsha-skeleton-card{height:136px;border-radius:14px;background:var(--dsw-alias-bg-skeleton);animation:dsha-pulse 1.2s ease-in-out infinite}
.dsha-skeleton-list{display:flex;flex-direction:column;gap:8px}
.dsha-skeleton-row{height:40px;border-radius:10px;background:var(--dsw-alias-bg-skeleton);animation:dsha-pulse 1.2s ease-in-out infinite}
@keyframes dsha-pulse{0%,100%{opacity:.55}50%{opacity:.9}}
.dsha-hint{color:var(--dsw-alias-label-tertiary);font-size:11px;margin-top:8px}
.dsha-overlay{position:fixed;inset:0;background:var(--dsw-alias-bg-mask-1);display:flex;align-items:center;justify-content:center;z-index:80;padding:32px}
.dsha-overlay-panel{position:relative;max-width:min(1100px,92vw);max-height:88vh;display:flex;flex-direction:column;gap:10px;background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l2);border-radius:16px;padding:16px;box-shadow:0 18px 60px rgba(0,0,0,.35)}
.dsha-preview-img{max-width:86vw;max-height:72vh;border-radius:10px;object-fit:contain;background:var(--dsw-alias-bg-layer-2)}
.dsha-preview-text{max-width:84vw;max-height:68vh;overflow:auto;border-radius:10px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);padding:14px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-primary);margin:0}
.dsha-preview-head{display:flex;align-items:center;gap:10px}
.dsha-preview-name{font-weight:600;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsha-preview-actions{margin-left:auto;display:flex;gap:6px}
.dsha-modal-backdrop{position:fixed;inset:0;background:var(--dsw-alias-bg-mask-1);display:flex;align-items:center;justify-content:center;z-index:90;padding:24px}
.dsha-modal{width:min(420px,92vw);background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l2);border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:12px;box-shadow:0 18px 60px rgba(0,0,0,.35)}
.dsha-modal-title{font-size:14px;font-weight:600;display:flex;align-items:center;gap:8px}
.dsha-modal-body{font-size:12.5px;color:var(--dsw-alias-label-secondary);word-break:break-word}
.dsha-modal-input{width:100%;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border-radius:8px;padding:7px 10px;font-size:13px;outline:none}
.dsha-modal-input:focus{border-color:var(--dsw-alias-brand-primary)}
.dsha-modal-wide{width:min(560px,94vw);max-height:88vh;overflow:auto}
.dsha-modal-actions{display:flex;justify-content:flex-end;gap:8px}
.dsha-guide{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);padding:10px 12px;display:flex;flex-direction:column;gap:8px;max-height:46vh;overflow:auto}
.dsha-guide-head{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dsha-guide-text{font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.6;word-break:break-word}
.dsha-guide-step{font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.6;word-break:break-word;padding-left:20px;position:relative}
.dsha-guide-step-num{position:absolute;left:0;top:0;width:16px;height:16px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;font-size:10px;display:flex;align-items:center;justify-content:center;margin-top:3px}
.dsha-guide-quote{border-left:3px solid var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2);border-radius:0 8px 8px 0;padding:8px 10px;font-size:12px;line-height:1.65;color:var(--dsw-alias-label-primary);word-break:break-word;user-select:text}
.dsha-guide-quote[data-static=false]{cursor:pointer}
.dsha-guide-quote[data-static=false]:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dsha-guide-actions{display:flex;gap:6px;flex-wrap:wrap}
.dsha-toast{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);background:var(--dsw-alias-toast-bg);color:var(--dsw-alias-toast-label);border-radius:10px;padding:7px 14px;font-size:12px;box-shadow:0 8px 24px rgba(0,0,0,.25);z-index:120;max-width:80%;white-space:normal;word-break:break-word}
.dsha-panel-icon-ring{display:block}
.dsha-batch-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 12px;margin-bottom:12px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:10px}
.dsha-batch-count{font-weight:600;font-size:12.5px;color:var(--dsw-alias-label-primary)}
.dsha-batch-check{width:15px;height:15px;accent-color:var(--dsw-alias-brand-primary);cursor:pointer}
.dsha-card .dsha-batch-check{position:absolute;top:10px;left:10px;z-index:2}
.dsha-row.dsha-batch-active{grid-template-columns:16px minmax(0,1fr) 92px 132px auto}
.dsha-version{display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);font-size:11px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.dsha-btn-update{border-color:transparent;color:#fff;background:linear-gradient(135deg,#16a34a,#22c55e);font-weight:600;position:relative;box-shadow:0 1px 6px rgba(34,197,94,.35)}
.dsha-btn-update:hover{filter:brightness(1.07);background:linear-gradient(135deg,#16a34a,#22c55e)}
.dsha-btn-update .dsha-dot{width:6px;height:6px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px rgba(255,255,255,.35);animation:dsha-pulse 1.4s ease-in-out infinite}
`

    // --- shared bits --------------------------------------------------------------

    function useEscape(enabled, onEscape) {
      useEffect(() => {
        if (!enabled) return undefined
        const handler = (event) => {
          if (event.key === 'Escape') onEscape()
        }
        window.addEventListener('keydown', handler)
        return () => window.removeEventListener('keydown', handler)
      }, [enabled, onEscape])
    }

    function Modal({ title, danger, size, onDismiss, autoFocusSelector, children }) {
      useEscape(true, onDismiss)
      const panelRef = useRef(null)
      useEffect(() => {
        const target = autoFocusSelector !== undefined ? panelRef.current?.querySelector(autoFocusSelector) : null
        target?.focus()
      }, [autoFocusSelector])
      return jsx('div', {
        className: 'dsha-modal-backdrop',
        onMouseDown: (event) => { if (event.target === event.currentTarget) onDismiss() },
        children: jsxs('div', {
          ref: panelRef,
          className: size === 'wide' ? 'dsha-modal dsha-modal-wide' : 'dsha-modal',
          role: 'dialog',
          'aria-modal': true,
          'aria-label': title,
          children: [
            jsxs('div', { className: 'dsha-modal-title', children: [danger ? '⚠️ ' : '', title] }),
            children,
          ],
        }),
      })
    }

    function NameFormModal({ title, label, initial, confirmLabel, onConfirm, onDismiss }) {
      const [value, setValue] = useState(initial)
      const [busy, setBusy] = useState(false)
      const inputRef = useRef(null)
      useEffect(() => { inputRef.current?.focus(); inputRef.current?.select() }, [])
      const submit = async () => {
        const trimmed = value.trim()
        if (trimmed === '' || busy) return
        setBusy(true)
        try {
          await onConfirm(trimmed)
        } finally {
          setBusy(false)
        }
      }
      return jsx(Modal, {
        title,
        onDismiss,
        children: jsxs(Fragment, {
          children: [
            jsx('input', {
              ref: inputRef,
              className: 'dsha-modal-input',
              value,
              placeholder: label,
              'aria-label': label,
              onChange: (event) => setValue(event.target.value),
              onKeyDown: (event) => { if (event.key === 'Enter') void submit() },
            }),
            jsxs('div', { className: 'dsha-modal-actions', children: [
              jsx('button', { className: 'dsha-btn', onClick: onDismiss, 'aria-label': '✕', children: '✕' }),
              jsx('button', { className: 'dsha-btn dsha-btn-primary', onClick: () => void submit(), disabled: busy, children: busy ? '…' : confirmLabel }),
            ] }),
          ],
        }),
      })
    }

    // --- entries -----------------------------------------------------------------

    function EntryActions({ entry, path, t, onPreview, onOpen, onReveal, onRename, onDelete }) {
      const kind = kindOf(entry)
      const child = path ? `${path}/${entry.name}` : entry.name
      const previewable = kind === 'image' || textPreviewable(entry, kind)
      return jsxs(Fragment, {
        children: [
          previewable && kind !== 'image' ? jsx('button', {
            className: 'dsha-icon-btn', title: t('action.preview'), 'aria-label': `${t('action.preview')}: ${entry.name}`,
            onClick: (event) => { event.stopPropagation(); onPreview(entry, child) },
            children: '👁',
          }) : null,
          jsx('button', {
            className: 'dsha-icon-btn', title: t('action.open'), 'aria-label': `${t('action.open')}: ${entry.name}`,
            onClick: (event) => { event.stopPropagation(); onOpen(entry, child) },
            children: '↗',
          }),
          jsx('button', {
            className: 'dsha-icon-btn', title: t('action.reveal'), 'aria-label': `${t('action.reveal')}: ${entry.name}`,
            onClick: (event) => { event.stopPropagation(); onReveal(entry, child) },
            children: '📂',
          }),
          jsx('button', {
            className: 'dsha-icon-btn', title: t('action.rename'), 'aria-label': `${t('action.rename')}: ${entry.name}`,
            onClick: (event) => { event.stopPropagation(); onRename(entry, child) },
            children: '✏️',
          }),
          jsx('button', {
            className: 'dsha-icon-btn', title: t('action.delete'), 'aria-label': `${t('action.delete')}: ${entry.name}`,
            onClick: (event) => { event.stopPropagation(); onDelete(entry, child) },
            children: '🗑',
          }),
        ],
      })
    }

    /** What one click/Enter activates for this entry. */
    function activate(entry, kind, { onNavigate, onPreview, onOpen }, child) {
      if (entry.type === 'directory') onNavigate(child)
      else if (kind === 'image' || textPreviewable(entry, kind)) onPreview(entry, child)
      else onOpen(entry, child)
    }

    function Card(props) {
      const { entry, path, t, onNavigate, onPreview, onOpen, onReveal, onRename, onDelete, batchMode, selected, onToggle } = props
      const kind = kindOf(entry)
      const art = KIND_ART[kind]
      const child = path ? `${path}/${entry.name}` : entry.name
      const isSelected = selected.has(child)
      const isImage = kind === 'image'
      return jsxs('div', {
        className: `dsha-card${entry.hidden ? ' dsha-entry-hidden' : ''}`,
        role: 'button',
        tabIndex: 0,
        'aria-label': `${entry.name} (${entry.type === 'directory' ? 'DIR' : formatSize(entry.size)})`,
        style: { '--dsha-glow': art.glow, '--dsha-chip': art.chip },
        onClick: () => (batchMode ? onToggle(child) : activate(entry, kind, { onNavigate, onPreview, onOpen }, child)),
        onKeyDown: (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            if (batchMode) onToggle(child)
            else activate(entry, kind, { onNavigate, onPreview, onOpen }, child)
          }
        },
        children: [
          batchMode ? jsx('input', {
            type: 'checkbox', className: 'dsha-batch-check', checked: isSelected,
            'aria-label': interpolate(t('batch.checkbox'), { name: entry.name }),
            onClick: (event) => event.stopPropagation(),
            onChange: () => onToggle(child),
          }) : null,
          jsxs('div', {
            className: 'dsha-card-thumb',
            'data-kind': kind,
            'data-has-preview': isImage ? 'true' : undefined,
            children: [
              isImage ? jsx('img', {
                className: 'dsha-card-thumb-preview',
                src: fileUrl(child),
                alt: '',
                loading: 'lazy',
              }) : null,
              jsx('span', { className: 'dsha-card-thumb-glow', style: { background: art.glow }, children: art.emoji }),
            ],
          }),
          jsxs('div', { className: 'dsha-card-body', children: [
            jsx('div', { className: 'dsha-card-name', title: entry.name, children: entry.name }),
            jsxs('div', { className: 'dsha-card-meta', children: [
              jsx('span', { className: 'dsha-kind-dot' }),
              jsx('span', { children: entry.type === 'directory' ? 'DIR' : formatSize(entry.size) }),
              jsx('span', { children: formatTime(entry.mtimeMs) }),
            ] }),
          ] }),
          jsx('div', {
            className: 'dsha-card-actions',
            onClick: (event) => event.stopPropagation(),
            onKeyDown: (event) => event.stopPropagation(),
            children: jsx(EntryActions, {
              entry, path, t,
              onPreview, onOpen, onReveal, onRename, onDelete,
            }),
          }),
        ],
      })
    }

    function ListRow(props) {
      const { entry, path, t, onNavigate, onPreview, onOpen, onReveal, onRename, onDelete, batchMode, selected, onToggle } = props
      const kind = kindOf(entry)
      const art = KIND_ART[kind]
      const child = path ? `${path}/${entry.name}` : entry.name
      const isSelected = selected.has(child)
      return jsxs('div', {
        className: `dsha-row${entry.hidden ? ' dsha-entry-hidden' : ''}${batchMode ? ' dsha-batch-active' : ''}`,
        role: 'button',
        tabIndex: 0,
        style: { '--dsha-glow': art.glow },
        onClick: () => (batchMode ? onToggle(child) : activate(entry, kind, { onNavigate, onPreview, onOpen }, child)),
        onKeyDown: (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            if (batchMode) onToggle(child)
            else activate(entry, kind, { onNavigate, onPreview, onOpen }, child)
          }
        },
        children: [
          batchMode ? jsx('input', {
            type: 'checkbox', className: 'dsha-batch-check', checked: isSelected,
            'aria-label': interpolate(t('batch.checkbox'), { name: entry.name }),
            onClick: (event) => event.stopPropagation(),
            onChange: () => onToggle(child),
          }) : null,
          jsxs('div', { className: 'dsha-row-name', children: [
            jsx('span', { className: 'dsha-row-glyph', style: { background: art.glow }, children: art.emoji }),
            jsxs('span', { className: 'dsha-row-title', children: [
              jsx('span', { className: 'dsha-row-name-text', title: entry.name, children: entry.name }),
              jsx('span', { className: 'dsha-row-kind', children: entry.type === 'directory' ? 'DIR' : entry.name.includes('.') ? entry.name.slice(entry.name.lastIndexOf('.') + 1).toUpperCase() : '—' }),
            ] }),
          ] }),
          jsx('div', { className: 'dsha-row-num dsha-num-right', children: entry.type === 'directory' ? jsx('span', { className: 'dsha-row-dim', children: '—' }) : formatSize(entry.size) }),
          jsx('div', { className: 'dsha-row-num', children: formatTime(entry.mtimeMs) }),
          jsx('div', {
            className: 'dsha-row-actions',
            onClick: (event) => event.stopPropagation(),
            onKeyDown: (event) => event.stopPropagation(),
            children: jsx(EntryActions, {
              entry, path, t,
              onPreview, onOpen, onReveal, onRename, onDelete,
            }),
          }),
        ],
      })
    }

        /** Split a root-relative entry path into its parent directory and name. */
    function splitPath(childPath) {
      const slash = childPath.lastIndexOf('/')
      return slash === -1
        ? { parent: '', name: childPath }
        : { parent: childPath.slice(0, slash), name: childPath.slice(slash + 1) }
    }

    /** One search hit: like a list row, plus the folder it lives in. */
    function SearchRow(props) {
      const { result, t, onNavigate, onPreview, onOpen, onReveal, onRename, onDelete, batchMode, selected, onToggle } = props
      const entry = { name: result.name, type: result.type, size: result.size, mtimeMs: result.mtimeMs, hidden: result.hidden }
      const kind = kindOf(entry)
      const art = KIND_ART[kind]
      const isSelected = selected.has(result.path)
      const { parent } = splitPath(result.path)
      return jsxs('div', {
        className: `dsha-row${entry.hidden ? ' dsha-entry-hidden' : ''}${batchMode ? ' dsha-batch-active' : ''}`,
        role: 'button',
        tabIndex: 0,
        style: { '--dsha-glow': art.glow },
        onClick: () => (batchMode ? onToggle(result.path) : activate(entry, kind, { onNavigate, onPreview, onOpen }, result.path)),
        onKeyDown: (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            if (batchMode) onToggle(result.path)
            else activate(entry, kind, { onNavigate, onPreview, onOpen }, result.path)
          }
        },
        children: [
          batchMode ? jsx('input', {
            type: 'checkbox', className: 'dsha-batch-check', checked: isSelected,
            'aria-label': interpolate(t('batch.checkbox'), { name: result.name }),
            onClick: (event) => event.stopPropagation(),
            onChange: () => onToggle(result.path),
          }) : null,
          jsxs('div', { className: 'dsha-row-name', children: [
            jsx('span', { className: 'dsha-row-glyph', style: { background: art.glow }, children: art.emoji }),
            jsxs('span', { className: 'dsha-row-title', children: [
              jsx('span', { className: 'dsha-row-name-text', title: result.name, children: result.name }),
              jsx('button', {
                className: 'dsha-crumb dsha-search-path',
                title: parent === '' ? t('crumb.root') : parent,
                'aria-label': `${t('action.openFolder')}: ${result.name}`,
                onClick: (event) => { event.stopPropagation(); onNavigate(parent) },
                children: parent === '' ? `🏠 ${t('crumb.root')}` : parent,
              }),
            ] }),
          ] }),
          jsx('div', { className: 'dsha-row-num dsha-num-right', children: entry.type === 'directory' ? jsx('span', { className: 'dsha-row-dim', children: '—' }) : formatSize(entry.size) }),
          jsx('div', { className: 'dsha-row-num', children: formatTime(entry.mtimeMs) }),
          jsx('div', {
            className: 'dsha-row-actions',
            onClick: (event) => event.stopPropagation(),
            onKeyDown: (event) => event.stopPropagation(),
            children: jsx(EntryActions, {
              entry, path: parent, t,
              onPreview, onOpen, onReveal, onRename, onDelete,
            }),
          }),
        ],
      })
    }

    // --- preview overlay -----------------------------------------------------------

    function PreviewOverlay({ preview, t, onOpenEntry, onDismiss }) {
      useEscape(true, onDismiss)
      const isImage = preview.kind === 'image'
      const [text, setText] = useState(null)
      const [error, setError] = useState(null)
      useEffect(() => {
        if (isImage) return undefined
        let alive = true
        setError(null)
        setText(null)
        fetchTextPreview(preview.path, 256 * 1024)
          .then((result) => { if (alive) setText(result) })
          .catch((cause) => { if (alive) setError(cause) })
        return () => { alive = false }
      }, [preview.path, isImage])
      return jsxs('div', {
        className: 'dsha-overlay',
        onMouseDown: (event) => { if (event.target === event.currentTarget) onDismiss() },
        children: [
          jsxs('div', { className: 'dsha-overlay-panel', role: 'dialog', 'aria-modal': true, 'aria-label': preview.name, children: [
            jsxs('div', { className: 'dsha-preview-head', children: [
              jsx('span', { children: isImage ? '🖼️' : '📄' }),
              jsx('span', { className: 'dsha-preview-name', title: preview.name, children: preview.name }),
              jsxs('div', { className: 'dsha-preview-actions', children: [
                jsx('button', { className: 'dsha-btn', onClick: () => onOpenEntry(preview.path), children: `↗ ${t('action.open')}` }),
                isImage ? jsx('a', {
                  className: 'dsha-btn', href: fileUrl(preview.path), download: preview.name,
                  children: `⬇ ${t('action.download')}`,
                }) : null,
                jsx('button', { className: 'dsha-btn dsha-btn-primary', onClick: onDismiss, children: `✕ ${t('preview.close')}` }),
              ] }),
            ] }),
            isImage
              ? jsx('img', { className: 'dsha-preview-img', src: fileUrl(preview.path), alt: preview.name })
              : jsxs(Fragment, {
                  children: [
                    error !== null ? jsx('div', {
                      className: 'dsha-empty-hint dsha-error',
                      children: error.kind === 'not-text'
                        ? t('preview.notText')
                        : error.kind === 'http' && error.message === 'HTTP 413'
                          ? t('error.code.too-large')
                          : interpolate(t('error.generic'), { message: error.message }),
                    }) : null,
                    error === null && text === null ? jsx('div', { className: 'dsha-empty-hint', children: t('preview.loading') }) : null,
                    text !== null ? jsx('pre', { className: 'dsha-preview-text', children: text.truncated ? `${text.text}\n…` : text.text }) : null,
                  ],
                }),
          ] }),
        ],
      })
    }

    // --- settings modal -----------------------------------------------------------

    /** Copy text to the clipboard, falling back to a hidden textarea when the API is blocked. */
    async function copyText(text) {
      try {
        await navigator.clipboard.writeText(text)
        return true
      } catch {
        try {
          const area = document.createElement('textarea')
          area.value = text
          area.setAttribute('readonly', 'readonly')
          area.style.position = 'fixed'
          area.style.top = '0'
          area.style.opacity = '0'
          document.body.appendChild(area)
          area.select()
          const done = typeof document.execCommand === 'function' && document.execCommand('copy')
          document.body.removeChild(area)
          return done === true
        } catch {
          return false
        }
      }
    }

    /**
     * The "how to use" block newcomers need: the panel only lists the configured
     * root, so DSH has to be told (via a global rule) to write there. Copy varies
     * by locale and by the folder configured above; the logic stays fixed.
     */
    function UsageGuide({ t, root, home, prompt, compact }) {
      const [copied, setCopied] = useState(null)
      const shownRoot = shortenHome(root, home)
      const livePrompt = (typeof shownRoot === 'string' && shownRoot !== '')
        ? interpolate(prompt, { root: shownRoot })
        : prompt
      const copy = async () => {
        const done = await copyText(livePrompt)
        setCopied(done ? 'ok' : 'fail')
      }
      const quote = jsx('div', {
        className: 'dsha-guide-quote',
        title: t('guide.copy'),
        'data-static': 'false',
        role: 'button',
        tabIndex: 0,
        onClick: () => void copy(),
        onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); void copy() } },
        children: livePrompt,
      })
      const copiedLine = copied === 'ok'
        ? jsx('div', { className: 'dsha-guide-text', children: `✅ ${t('guide.copied')}` })
        : copied === 'fail' ? jsx('div', { className: 'dsha-guide-text dsha-error', children: t('guide.copyFailed') }) : null
      const copyButton = jsx('button', { className: 'dsha-btn', onClick: () => void copy(), children: `📋 ${t('guide.copy')}` })
      const numbered = (n, text) => jsxs('div', { className: 'dsha-guide-step', children: [
        jsx('span', { className: 'dsha-guide-step-num', children: String(n) }),
        text,
      ] })
      if (compact === true) {
        return jsxs(Fragment, { children: [
          numbered(1, t('guide.step2')),
          quote,
          copiedLine,
          jsx('div', { className: 'dsha-guide-text', children: t('guide.promptLevel') }),
          jsxs('div', { className: 'dsha-guide-actions', children: [copyButton] }),
        ] })
      }
      return jsxs('div', { className: 'dsha-guide', children: [
        jsx('div', { className: 'dsha-guide-head', children: `📘 ${t('guide.title')}` }),
        jsx('div', { className: 'dsha-guide-text', children: t('guide.intro') }),
        numbered(1, t('guide.step1')),
        numbered(2, t('guide.step2')),
        quote,
        copiedLine,
        jsx('div', { className: 'dsha-guide-text', children: t('guide.promptLevel') }),
        numbered(3, t('guide.step3')),
        jsxs('div', { className: 'dsha-guide-actions', children: [copyButton] }),
      ] })
    }

    /** Change the artifacts root: system picker or a typed full path. */
    function SettingsModal({ rootInfo, t, onPick, onSave, onDismiss }) {
      const [value, setValue] = useState(rootInfo?.root ?? '')
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState(null)
      const inputRef = useRef(null)
      useEffect(() => { inputRef.current?.focus() }, [])
      const pick = async () => {
        setError(null)
        try {
          const picked = await onPick()
          if (picked !== null && picked !== undefined && picked !== '') setValue(picked)
        } catch (cause) {
          setError(t('settings.pick.unavailable'))
        }
      }
      const save = async () => {
        const trimmed = value.trim()
        if (trimmed === '' || busy) return
        if (!/^[/\\]/u.test(trimmed) && !/^[a-zA-Z]:[/\\]/u.test(trimmed)) {
          setError(t('error.rootAbsolute'))
          return
        }
        setBusy(true)
        setError(null)
        try {
          const saved = await onSave(trimmed)
          setBusy(false)
          return saved // handed back through onSave's own completion path
        } catch (cause) {
          setBusy(false)
          setError(interpolate(t('error.rootSaved'), { message: cause instanceof Error ? cause.message : String(cause) }))
        }
      }
      return jsx(Modal, {
        title: `⚙ ${t('settings.title')}`,
        onDismiss,
        size: 'wide',
        children: jsxs(Fragment, {
          children: [
            jsxs('div', { className: 'dsha-modal-body', children: [
              `${t('settings.current')}: `,
              jsx('span', { style: { 'font-family': 'ui-monospace, Menlo, Consolas, monospace', 'word-break': 'break-all' }, children: rootInfo?.root ?? '…' }),
              rootInfo?.source !== undefined ? jsx('span', { className: 'dsha-row-kind', children: rootInfo.source }) : null,
            ] }),
            jsx('button', { className: 'dsha-btn', onClick: () => void pick(), children: `📂 ${t('settings.pick')}` }),
            jsx('div', { className: 'dsha-modal-body', children: t('settings.manual') }),
            jsx('input', {
              ref: inputRef,
              className: 'dsha-modal-input',
              value,
              placeholder: t('settings.placeholder'),
              'aria-label': t('settings.title'),
              onChange: (event) => setValue(event.target.value),
              onKeyDown: (event) => { if (event.key === 'Enter') void save() },
            }),
            error !== null ? jsx('div', { className: 'dsha-modal-body dsha-error', children: error }) : null,
            jsx('div', { className: 'dsha-modal-body', children: t('settings.hint') }),
            jsx(UsageGuide, { t, root: rootInfo?.root, home: rootInfo?.home, prompt: t('guide.prompt') }),
            jsxs('div', { className: 'dsha-modal-actions', children: [
              jsx('button', { className: 'dsha-btn', onClick: onDismiss, children: t('action.cancel') }),
              jsx('button', { className: 'dsha-btn dsha-btn-primary', disabled: busy, onClick: () => void save(), children: busy ? `… ${t('action.working')}` : `💾 ${t('settings.save')}` }),
            ] }),
          ],
        }),
      })
    }

    // --- sidebar icon ----------------------------------------------------------------

    function PanelIcon(props) {
      const { size = 20, active } = props
      const gradId = useRef(`dsha-icon-grad-${Math.random().toString(36).slice(2, 9)}`)
      return jsxs('svg', {
        className: 'dsha-panel-icon-ring',
        viewBox: '0 0 48 48',
        width: size,
        height: size,
        'aria-hidden': true,
        style: { display: 'block' },
        children: [
          jsx('defs', {
            children: jsxs('linearGradient', {
              id: gradId.current,
              x1: '0', y1: '0', x2: '1', y2: '1',
              children: [
                jsx('stop', { offset: '0', stopColor: '#6366f1' }),
                jsx('stop', { offset: '0.55', stopColor: '#ec4899' }),
                jsx('stop', { offset: '1', stopColor: '#f59e0b' }),
              ],
            }),
          }),
          jsx('rect', {
            x: '2', y: '2', width: '44', height: '44', rx: '12',
            fill: `url(#${gradId.current})`,
            stroke: active === true ? 'rgba(255,255,255,0.85)' : 'none',
            strokeWidth: active === true ? 2.5 : 0,
          }),
          jsx('path', {
            d: 'M12 17.5a2.5 2.5 0 0 1 2.5-2.5h6l2.6 3h10.4a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5h-19a2.5 2.5 0 0 1-2.5-2.5z',
            fill: 'rgba(255,255,255,0.92)',
          }),
          jsx('circle', { cx: '17', cy: '35.5', r: '2.1', fill: '#fde047' }),
          jsx('circle', { cx: '24', cy: '35.5', r: '2.1', fill: '#34d399' }),
          jsx('circle', { cx: '31', cy: '35.5', r: '2.1', fill: '#38bdf8' }),
        ],
      })
    }

    // --- main panel -------------------------------------------------------------------

    function ArtifactsPanel(props) {
      const { t, pickDirectory } = props
      const [path, setPath] = useState('')
      const [listing, setListing] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState(null)
      const [rootInfo, setRootInfo] = useState(null)
      const [versionInfo, setVersionInfo] = useState(null)
      const [updating, setUpdating] = useState(false)
      const [view, setView] = useState(() => {
        try { return window.localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'card' } catch { return 'card' }
      })
      const [sortMode, setSortMode] = useState(() => {
        try {
          const stored = window.localStorage.getItem(SORT_KEY)
          return stored === 'name' || stored === 'size' ? stored : 'mtime'
        } catch { return 'mtime' }
      })
      const [hideCode, setHideCode] = useState(() => {
        try { return window.localStorage.getItem(HIDE_CODE_KEY) === '1' } catch { return false }
      })
      const [trashOpen, setTrashOpen] = useState(false)
      const [trashData, setTrashData] = useState(null)
      const [trashLoading, setTrashLoading] = useState(false)
      const [trashError, setTrashError] = useState(null)
      const [filter, setFilter] = useState('')
      const [search, setSearch] = useState(null)
      const [searchLoading, setSearchLoading] = useState(false)
      const [searchError, setSearchError] = useState(null)
      const [preview, setPreview] = useState(null)
      const [dialog, setDialog] = useState(null)
      const [notice, setNotice] = useState(null)
      const [batchMode, setBatchMode] = useState(false)
      const [selected, setSelected] = useState(() => new Set())
      const noticeTimer = useRef(null)
      const pathRef = useRef('')
      const searchRef = useRef('')

      const showToast = useCallback((text) => {
        setNotice(text)
        if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current)
        noticeTimer.current = window.setTimeout(() => setNotice(null), 2600)
      }, [])
      useEffect(() => () => { if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current) }, [])

      /** One failed action reported in the user's language when the code is known. */
      const reportFailure = useCallback((cause) => {
        const code = cause?.code
        const localized = code !== undefined && code !== null ? t(`error.code.${code}`) : undefined
        const message = localized !== undefined && !localized.startsWith('error.code.')
          ? localized
          : interpolate(t('error.generic'), { message: cause instanceof Error ? cause.message : String(cause) })
        showToast(message)
      }, [t, showToast])

      const load = useCallback(async (target) => {
        setLoading(true)
        setError(null)
        pathRef.current = target
        try {
          const result = await fetchList(target)
          if (pathRef.current !== target) return
          setListing(result)
        } catch (cause) {
          if (pathRef.current !== target) return
          setListing(null)
          const code = cause?.code
          const localized = code !== undefined && code !== null ? t(`error.code.${code}`) : undefined
          setError(localized !== undefined && !localized.startsWith('error.code.')
            ? localized
            : cause instanceof Error ? cause.message : String(cause))
        } finally {
          if (pathRef.current === target) setLoading(false)
        }
      }, [t])

      useEffect(() => { void load('') }, [load])

      // Where the artifacts root is and where it comes from, for the subtitle
      // and the settings dialog.
      useEffect(() => {
        let alive = true
        fetchConfig()
          .then((info) => { if (alive) setRootInfo({ root: info.root, source: info.source, exists: info.exists }) })
          .catch(() => { /* the header still works; the dialog shows the failure */ })
        return () => { alive = false }
      }, [])

      // Installed version (from the host module) plus any newer version the
      // host learnt from the upstream registry / GitHub. Drives the badge and
      // the Update button in the title bar.
      useEffect(() => {
        let alive = true
        fetchVersionInfo()
          .then((info) => { if (alive) setVersionInfo({ current: info.current, latest: info.latest, hasUpdate: info.hasUpdate === true }) })
          .catch(() => { /* the badge simply stays hidden when the route is absent */ })
        return () => { alive = false }
      }, [])

      /** Kick off the plugin update on the host, then tell the user to restart. */
      const runUpdate = useCallback(async () => {
        if (updating) return
        const target = versionInfo?.latest ?? ''
        setUpdating(true)
        try {
          await postUpdate()
          showToast(target !== ''
            ? interpolate(t('notice.updateStarted'), { v: target })
            : t('notice.updateDone'))
        } catch (cause) {
          const code = cause?.code
          const localized = code !== undefined && code !== null ? t(`error.code.${code}`) : undefined
          showToast(localized !== undefined && !localized.startsWith('error.code.')
            ? localized
            : interpolate(t('error.updateFailed'), { message: cause instanceof Error ? cause.message : String(cause) }))
        } finally {
          setUpdating(false)
        }
      }, [updating, versionInfo, t, showToast])

      /** Save a new root and wait until the restarted host serves it. */
      const saveRoot = useCallback(async (value) => {
        const saved = await postConfig(value)
        showToast(interpolate(t('notice.rootSaved'), { root: saved.root }))
        for (let attempt = 0; attempt < 8; attempt += 1) {
          await new Promise((resolve) => { window.setTimeout(resolve, 400) })
          try {
            const info = await fetchConfig()
            if (info.root === saved.root) {
              setRootInfo({ root: info.root, source: info.source, exists: info.exists })
              break
            }
          } catch {
            // the plugin is restarting; keep polling
          }
        }
        setDialog(null)
        setFilter('')
        setSearch(null)
        setPath('')
        pathRef.current = ''
        void load('')
        return saved.root
      }, [t, showToast, load])

      // The search box: debounced whole-tree name search, replacing the body
      // while a query is active; emptying it returns to the directory view.
      const searchActive = filter.trim() !== ''
      const runSearch = useCallback(async (query) => {
        searchRef.current = query
        if (query === '') {
          setSearch(null)
          setSearchError(null)
          setSearchLoading(false)
          return
        }
        setSearchLoading(true)
        setSearchError(null)
        try {
          let result
          try {
            result = await fetchSearch(query, 200)
          } catch (cause) {
            // A 404 here means the running host module predates the dedicated
            // route; walk the tree over `.list` instead, same answers.
            if (cause.status !== 404 && cause.message !== 'HTTP 404') throw cause
            result = await fetchSearchByWalk(query, 200, () => searchRef.current !== query)
            if (result === null) return // superseded by a newer query
          }
          if (searchRef.current !== query) return
          setSearch(result)
          setSearchLoading(false)
        } catch (cause) {
          if (searchRef.current !== query) return
          setSearch(null)
          const unavailable = cause.status === 404 || cause.message === 'HTTP 404'
          setSearchError(unavailable ? t('error.search.unavailable') : cause instanceof Error ? cause.message : String(cause))
          setSearchLoading(false)
        }
      }, [t])
      useEffect(() => {
        const query = filter.trim()
        const timer = window.setTimeout(() => { void runSearch(query) }, 350)
        return () => window.clearTimeout(timer)
      }, [filter, runSearch])

      const navigate = useCallback((target) => {
        setFilter('')
        setSearch(null)
        setPath(target)
        setSelected(new Set())
        void load(target)
      }, [load])

      const changeView = useCallback((mode) => {
        setView(mode)
        try { window.localStorage.setItem(VIEW_KEY, mode) } catch { /* preference is best-effort */ }
      }, [])

      const changeSort = useCallback((mode) => {
        setSortMode(mode)
        try { window.localStorage.setItem(SORT_KEY, mode) } catch { /* preference is best-effort */ }
      }, [])

      const changeHideCode = useCallback((on) => {
        setHideCode(on)
        try { window.localStorage.setItem(HIDE_CODE_KEY, on ? '1' : '0') } catch { /* preference is best-effort */ }
      }, [])

      const entries = useMemo(() => {
        const raw = listing?.entries ?? []
        const kept = hideCode ? raw.filter((entry) => !isTransientFile(entry)) : raw
        const sorted = [...kept].sort((a, b) => {
          const aDir = a.type === 'directory'
          const bDir = b.type === 'directory'
          if (aDir !== bDir) return aDir ? -1 : 1
          if (sortMode === 'name') return a.name.localeCompare(b.name, 'zh-Hans-CN', { numeric: true })
          if (sortMode === 'size') return (b.size ?? -1) - (a.size ?? -1)
          return (b.mtimeMs ?? 0) - (a.mtimeMs ?? 0)
        })
        return sorted
      }, [listing, sortMode, hideCode])

      const hiddenCodeCount = useMemo(() => {
        if (!hideCode) return 0
        return (listing?.entries ?? []).filter((entry) => isTransientFile(entry)).length
      }, [listing, hideCode])

      const stats = useMemo(() => {
        let folders = 0
        let files = 0
        let bytes = 0
        for (const entry of entries) {
          if (entry.type === 'directory') folders += 1
          else { files += 1; bytes += Number(entry.size ?? 0) }
        }
        return { folders, files, bytes }
      }, [entries])

      const openEntry = useCallback(async (entry, child) => {
        try {
          await postAction({ action: 'open', path: child })
          showToast(t('notice.opened'))
        } catch (cause) {
          reportFailure(cause)
        }
      }, [t, showToast, reportFailure])

      const revealEntry = useCallback(async (entry, child) => {
        try {
          await postAction({ action: 'reveal', path: child })
          showToast(t('notice.revealed'))
        } catch (cause) {
          reportFailure(cause)
        }
      }, [t, showToast, reportFailure])

      const previewEntry = useCallback((entry, child) => {
        setPreview({ name: entry.name, path: child, kind: kindOf(entry) })
      }, [])

      const askRename = useCallback((entry, child) => {
        setDialog({ kind: 'rename', entry, path: child })
      }, [])

      const askDelete = useCallback((entry, child) => {
        setDialog({ kind: 'trash', entry, path: child })
      }, [])

      const askMkdir = useCallback(() => {
        setDialog({ kind: 'mkdir' })
      }, [])

      const askGuide = useCallback(() => {
        setDialog({ kind: 'guide' })
      }, [])
      const askSettings = useCallback(() => {
        setDialog({ kind: 'settings' })
      }, [])

      // --- recycle bin ----------------------------------------------------------

      const loadTrash = useCallback(async () => {
        setTrashLoading(true)
        setTrashError(null)
        try {
          const result = await fetchTrash()
          setTrashData(result)
        } catch (cause) {
          setTrashData(null)
          setTrashError(cause instanceof Error ? cause.message : String(cause))
        } finally {
          setTrashLoading(false)
        }
      }, [])

      const openTrash = useCallback(() => {
        setTrashOpen(true)
        void loadTrash()
      }, [loadTrash])

      const closeTrash = useCallback(() => {
        setTrashOpen(false)
        setTrashData(null)
        setTrashError(null)
      }, [])

      const trashEntryPath = useCallback((entryName) => `.dsh-artifacts-trash/${entryName}`, [])

      const restoreFromTrash = useCallback(async (entry) => {
        try {
          const result = await postAction({ action: 'restore', path: trashEntryPath(entry.name) })
          showToast(interpolate(t('trash.restored'), { path: result.path }))
          void loadTrash()
          void load(pathRef.current)
        } catch (cause) {
          reportFailure(cause)
        }
      }, [t, showToast, loadTrash, load, reportFailure, trashEntryPath])

      const purgeFromTrash = useCallback(async (entry) => {
        try {
          await postAction({ action: 'purge', path: trashEntryPath(entry.name) })
          showToast(interpolate(t('trash.purged'), { name: entry.originalRel }))
          void loadTrash()
        } catch (cause) {
          reportFailure(cause)
        }
      }, [t, showToast, loadTrash, reportFailure, trashEntryPath])

      const emptyTrash = useCallback(async () => {
        try {
          await postAction({ action: 'empty-trash', path: '' })
          showToast(t('trash.emptied'))
          void loadTrash()
          void load(pathRef.current)
        } catch (cause) {
          reportFailure(cause)
        }
      }, [t, showToast, loadTrash, load, reportFailure])

      const dismissDialog = useCallback(() => setDialog(null), [])

      // --- batch management ----------

      const toggleBatch = useCallback(() => {
        setBatchMode((mode) => !mode)
        setSelected(new Set())
      }, [])

      const toggleSelected = useCallback((childPath) => {
        setSelected((prev) => {
          const next = new Set(prev)
          if (next.has(childPath)) next.delete(childPath)
          else next.add(childPath)
          return next
        })
      }, [])

      const visiblePaths = useMemo(() => {
        if (searchActive) {
          // Search always covers every file: the hide-code toggle only declutters
          // directory listings, never filters deliverable files out of results.
          const resultsRaw = search?.results ?? []
          return resultsRaw.map((result) => result.path)
        }
        return entries.map((entry) => (path ? `${path}/${entry.name}` : entry.name))
      }, [searchActive, search, entries, path])

      const selectAllVisible = useCallback(() => {
        setSelected(new Set(visiblePaths))
      }, [visiblePaths])

      const selectNone = useCallback(() => {
        setSelected(new Set())
      }, [])

      const selectedPaths = useMemo(() => [...selected].sort(), [selected])

      const runBatch = useCallback(async (payload, doneMsg) => {
        const result = await postAction(payload)
        const moved = Number(result?.moved ?? 0)
        const failedCount = Array.isArray(result?.failed) ? result.failed.length : 0
        showToast(failedCount > 0 ? interpolate(t('batch.partial'), { n: moved, m: failedCount }) : interpolate(doneMsg, { n: moved }))
        setSelected(new Set())
        if (searchRef.current !== '') void runSearch(searchRef.current)
        void load(pathRef.current)
        return result
      }, [postAction, t, showToast, runSearch, load])

      const batchTrash = useCallback(() => {
        if (selectedPaths.length === 0) {
          showToast(t('batch.needSelection'))
          return
        }
        setDialog({ kind: 'batch-trash', count: selectedPaths.length, paths: selectedPaths })
      }, [selectedPaths, t, showToast])

      const askBatchMove = useCallback(() => {
        if (selectedPaths.length === 0) {
          showToast(t('batch.needSelection'))
          return
        }
        setDialog({ kind: 'batch-move' })
      }, [selectedPaths, t, showToast])

      const confirmBatchMove = useCallback(async (value) => {
        const target = String(value ?? '').trim().replace(/^[/\\]+/u, '').replace(/[/\\]+$/u, '')
        if (/(^|[/\\])\.\.([/\\]|$)/u.test(target)) {
          showToast(t('error.code.outside-root'))
          return
        }
        try {
          await runBatch({ action: 'batch-move', paths: selectedPaths, to: target }, t('batch.moved'))
          setDialog(null)
        } catch (cause) {
          reportFailure(cause)
        }
      }, [selectedPaths, t, showToast, runBatch, reportFailure])

      const confirmDialog = useCallback(async (value) => {
        const current = dialog
        if (current === null) return
        if (current.kind === 'rename' || current.kind === 'mkdir') {
          const invalid = validateName(value)
          if (invalid !== undefined) {
            showToast(t(invalid))
            return
          }
        }
        try {
          if (current.kind === 'rename') {
            await postAction({ action: 'rename', path: current.path, name: value })
            showToast(interpolate(t('notice.renamed'), { name: value }))
          } else if (current.kind === 'mkdir') {
            await postAction({ action: 'mkdir', path: pathRef.current, name: value })
            showToast(interpolate(t('notice.created'), { name: value }))
          } else if (current.kind === 'trash') {
            await postAction({ action: 'trash', path: current.path })
            showToast(interpolate(t('confirm.trash.title'), { }) + '：' + current.entry.name)
          } else if (current.kind === 'batch-trash') {
            await runBatch({ action: 'batch-trash', paths: current.paths }, t('batch.trashed'))
          }
          setDialog(null)
          if (searchRef.current !== '') void runSearch(searchRef.current)
          void load(pathRef.current)
        } catch (cause) {
          reportFailure(cause)
        }
      }, [dialog, t, showToast, reportFailure, load, runSearch, runBatch])

      const crumbs = useMemo(() => {
        const parts = path === '' ? [] : path.split('/')
        const acc = []
        for (const part of parts) {
          acc.push({ name: part, path: acc.length === 0 ? part : `${acc[acc.length - 1].path}/${part}` })
        }
        return acc
      }, [path])

      const shared = { t, onNavigate: navigate, onPreview: previewEntry, onOpen: openEntry, onReveal: revealEntry, onRename: askRename, onDelete: askDelete, batchMode, selected, onToggle: toggleSelected }
      const parentTarget = listing?.parent ?? ''

      return jsxs('div', { className: 'dsha-root', children: [
        jsx('style', { children: STYLE }),
        jsxs('div', { className: 'dsha-header', children: [
          jsxs('div', { className: 'dsha-title-row', children: [
            jsx('span', { className: 'dsha-title-mark', children: '🗂️' }),
            jsxs('span', { className: 'dsha-title', children: [
              t('panel.title'),
              jsx('span', { className: 'dsha-subtitle', title: rootInfo?.root ?? '', children: rootInfo?.root !== undefined ? `${t('panel.subtitle')} · ${rootInfo.root}` : t('panel.subtitle') }),
            ] }),
            jsxs('div', { className: 'dsha-header-actions', children: [
              versionInfo !== null && versionInfo.current !== undefined && versionInfo.current !== ''
                ? jsx('span', { className: 'dsha-version', title: versionInfo.latest !== undefined ? `${versionInfo.current} → ${versionInfo.latest}` : versionInfo.current, children: '🏷 ' + interpolate(t('version.label'), { v: versionInfo.current }) })
                : null,
              versionInfo !== null && versionInfo.hasUpdate === true
                ? jsx('button', {
                    className: 'dsha-btn dsha-btn-update',
                    onClick: () => void runUpdate(),
                    disabled: updating,
                    title: interpolate(t('action.updateTitle'), { v: versionInfo.latest ?? '' }),
                    children: [
                      jsx('span', { className: 'dsha-dot' }),
                      updating ? t('action.working') : `⬆ ${t('action.update')} v${versionInfo.latest ?? ''}`,
                    ],
                  })
                : null,
              jsx('button', { className: 'dsha-btn dsha-btn-icon', onClick: askGuide, title: t('guide.reopen'), 'aria-label': t('guide.reopen'), children: '❓' }),
              jsx('button', { className: 'dsha-btn dsha-btn-icon', onClick: askSettings, title: t('settings.title'), 'aria-label': t('settings.title'), children: '⚙' }),
              jsx('button', { className: 'dsha-btn dsha-btn-icon', onClick: openTrash, title: t('trash.open'), 'aria-label': t('trash.open'), children: '🗑' }),
              jsx('button', {
                className: 'dsha-btn', onClick: toggleBatch,
                title: batchMode ? t('batch.exit') : t('batch.toggle'),
                'aria-label': batchMode ? t('batch.exit') : t('batch.toggle'),
                'aria-pressed': batchMode,
                children: batchMode ? `✅ ${t('batch.exit')}` : `☑ ${t('batch.toggle')}`,
              }),
              jsx('button', {
                className: 'dsha-btn', onClick: () => changeHideCode(!hideCode),
                title: hideCode ? t('action.showCode') : t('action.toggleCode'),
                'aria-pressed': hideCode,
                children: hideCode ? `🙈 ${t('action.showCode')}` : `🙈 ${t('action.toggleCode')}`,
              }),
              jsx('button', { className: 'dsha-btn dsha-btn-primary', onClick: askMkdir, children: `📁 ${t('action.mkdir')}` }),
              jsx('button', { className: 'dsha-btn dsha-btn-icon', onClick: () => void load(pathRef.current), disabled: loading, title: t('action.refresh'), 'aria-label': t('action.refresh'), children: '⟳' }),
              jsx('div', { className: 'dsha-segment', role: 'group', 'aria-label': t('panel.view'), children: [
                jsx('button', { 'data-active': view === 'card', 'aria-pressed': view === 'card', onClick: () => changeView('card'), children: `🗂 ${t('view.card')}` }),
                jsx('button', { 'data-active': view === 'list', 'aria-pressed': view === 'list', onClick: () => changeView('list'), children: `📝 ${t('view.list')}` }),
              ] }),
            ] }),
          ] }),
          jsxs('div', { className: 'dsha-crumb-row', children: [
            jsx('button', {
              className: 'dsha-btn dsha-btn-icon', onClick: () => navigate(parentTarget), disabled: path === '' || parentTarget === path,
              title: t('action.up'), 'aria-label': t('action.up'), children: '⬆',
            }),
            jsxs('div', { className: 'dsha-crumbs', children: [
              jsx('button', {
                className: 'dsha-crumb', 'data-current': path === '', onClick: () => navigate(''),
                title: rootInfo?.root ?? '', children: `🏠 ${t('crumb.root')}`,
              }),
              crumbs.map((crumb) => jsxs(Fragment, { children: [
                jsx('span', { className: 'dsha-crumb-sep', children: '›' }),
                jsx('button', {
                  className: 'dsha-crumb', 'data-current': crumb.path === path, title: crumb.name,
                  onClick: () => navigate(crumb.path), children: crumb.name,
                }),
              ] }, crumb.path)),
            ] }),
            jsxs('div', { className: 'dsha-stats', children: [
              jsx('span', { className: 'dsha-stat-pill', children: `📁 ${interpolate(t('stat.folders'), { n: stats.folders })}` }),
              jsx('span', { className: 'dsha-stat-pill', children: `📄 ${interpolate(t('stat.files'), { n: stats.files })}` }),
              stats.files > 0 ? jsx('span', { className: 'dsha-stat-pill', children: `⚖️ ${interpolate(t('stat.size'), { size: formatSize(stats.bytes) })}` }) : null,
            ] }),
            jsxs('div', { className: 'dsha-searchbox', children: [
              jsx('span', { className: 'dsha-searchbox-icon', children: '🔍' }),
              jsx('input', {
                className: 'dsha-filter', value: filter, placeholder: t('filter.placeholder'),
                'aria-label': t('filter.label'),
                onChange: (event) => setFilter(event.target.value),
                onKeyDown: (event) => { if (event.key === 'Escape' && filter !== '') setFilter('') },
              }),
            ] }),
            jsx('select', {
              className: 'dsha-select', value: sortMode, 'aria-label': t('sort.label'),
              onChange: (event) => changeSort(event.target.value),
              children: [
                jsx('option', { value: 'mtime', children: t('sort.mtime') }),
                jsx('option', { value: 'name', children: t('sort.name') }),
                jsx('option', { value: 'size', children: t('sort.size') }),
              ],
            }),
          ] }),
        ] }),
        jsxs('div', { className: 'dsha-body', children: [
          batchMode && !trashOpen ? jsxs('div', { className: 'dsha-batch-bar', children: [
            jsx('span', { className: 'dsha-batch-count', children: interpolate(t('batch.selected'), { n: selected.size }) }),
            jsx('button', { className: 'dsha-btn', onClick: selectAllVisible, children: t('batch.selectAll') }),
            jsx('button', { className: 'dsha-btn', onClick: selectNone, children: t('batch.selectNone') }),
            jsx('button', { className: 'dsha-btn dsha-btn-danger', onClick: batchTrash, children: `🗑 ${t('batch.trash')}` }),
            jsx('button', { className: 'dsha-btn', onClick: askBatchMove, children: `📦 ${t('batch.move')}` }),
            jsx('button', { className: 'dsha-btn', style: { marginLeft: 'auto' }, onClick: toggleBatch, children: t('batch.exit') }),
          ] }) : null,
          (() => {
            if (trashOpen) {
              return jsxs(Fragment, {
                children: [
                  jsxs('div', { className: 'dsha-search-band', children: [
                    jsx('span', { className: 'dsha-stat-pill', children: `🗑 ${t('trash.title')}` }),
                    (trashData?.entries ?? []).length > 0 ? jsx('button', {
                      className: 'dsha-btn dsha-btn-danger',
                      onClick: () => { if (window.confirm(interpolate(t('trash.empty.confirm'), { n: trashData.entries.length }))) void emptyTrash() },
                      children: `🧹 ${t('trash.empty.button')}`,
                    }) : null,
                    jsx('button', { className: 'dsha-btn', style: { marginLeft: 'auto' }, onClick: closeTrash, children: `↩ ${t('trash.back')}` }),
                  ] }),
                  (() => {
                    if (trashLoading) {
                      return jsx('div', { className: 'dsha-skeleton-list', children: [0, 1, 2, 3].map((n) => jsx('div', { className: 'dsha-skeleton-row' }, n)) })
                    }
                    if (trashError !== null) {
                      return jsxs('div', { className: 'dsha-state', children: [
                        jsx('div', { className: 'dsha-empty-emoji', children: '🧯' }),
                        jsx('div', { className: 'dsha-empty-title dsha-error', children: t('error.title') }),
                        jsx('div', { className: 'dsha-empty-hint', children: trashError }),
                        jsx('button', { className: 'dsha-btn dsha-btn-primary', onClick: () => void loadTrash(), children: `⟳ ${t('action.retry')}` }),
                      ] })
                    }
                    const binEntries = trashData?.entries ?? []
                    if (binEntries.length === 0) {
                      return jsxs('div', { className: 'dsha-state', children: [
                        jsx('div', { className: 'dsha-empty-emoji', children: '🗑️' }),
                        jsx('div', { className: 'dsha-empty-title', children: t('trash.empty.title') }),
                        jsx('div', { className: 'dsha-empty-hint', children: t('trash.empty.hint') }),
                      ] })
                    }
                    return jsx('div', { className: 'dsha-list', children: binEntries.map((entry) => {
                      const kind = kindOf(entry)
                      const art = KIND_ART[kind]
                      return jsxs('div', {
                        className: 'dsha-row',
                        style: { '--dsha-glow': art.glow, gridTemplateColumns: 'minmax(0,1fr) 132px auto' },
                        children: [
                          jsxs('div', { className: 'dsha-row-name', children: [
                            jsx('span', { className: 'dsha-row-glyph', style: { background: art.glow }, children: art.emoji }),
                            jsxs('span', { className: 'dsha-row-title', children: [
                              jsx('span', { className: 'dsha-row-name-text', title: entry.originalRel, children: entry.originalRel }),
                              jsx('span', { className: 'dsha-row-kind', children: entry.type === 'directory' ? 'DIR' : formatSize(entry.size) }),
                            ] }),
                          ] }),
                          jsx('div', { className: 'dsha-row-num', children: formatTime(entry.deletedAt) }),
                          jsxs('div', { className: 'dsha-row-actions', style: { opacity: 1 }, children: [
                            jsx('button', {
                              className: 'dsha-icon-btn', title: t('trash.restore'), 'aria-label': `${t('trash.restore')}: ${entry.originalRel}`,
                              onClick: () => void restoreFromTrash(entry), children: '↩',
                            }),
                            jsx('button', {
                              className: 'dsha-icon-btn', title: t('trash.purge'), 'aria-label': `${t('trash.purge')}: ${entry.originalRel}`,
                              onClick: () => { if (window.confirm(interpolate(t('trash.purge.confirm'), { name: entry.originalRel }))) void purgeFromTrash(entry) },
                              children: '🔥',
                            }),
                          ] }),
                        ],
                      }, entry.name)
                    }) })
                  })(),
                ],
              })
            }
            if (searchActive) {
              const query = filter.trim()
              if (searchLoading) {
                return jsx('div', { className: 'dsha-skeleton-list', children: [0, 1, 2, 3, 4, 5, 6].map((n) => jsx('div', { className: 'dsha-skeleton-row' }, n)) })
              }
              if (searchError !== null) {
                return jsxs('div', { className: 'dsha-state', children: [
                  jsx('div', { className: 'dsha-empty-emoji', children: '🧯' }),
                  jsx('div', { className: 'dsha-empty-title dsha-error', children: t('error.title') }),
                  jsx('div', { className: 'dsha-empty-hint', children: searchError }),
                  jsx('button', { className: 'dsha-btn dsha-btn-primary', onClick: () => void runSearch(query), children: `⟳ ${t('action.retry')}` }),
                ] })
              }
              // Search returns every matching file by name; the hide-code toggle
              // is a directory-listing declutter and must not hide deliverables here.
              const results = search?.results ?? []
              if (results.length === 0) {
                return jsxs('div', { className: 'dsha-state', children: [
                  jsx('div', { className: 'dsha-empty-emoji', children: '🔍' }),
                  jsx('div', { className: 'dsha-empty-title', children: interpolate(t('search.empty.title'), { q: query }) }),
                  jsx('div', { className: 'dsha-empty-hint', children: t('search.empty.hint') }),
                  search?.truncated === true
                    ? jsx('div', { className: 'dsha-empty-hint', children: `⚠️ ${interpolate(t('search.hint.incomplete'), { n: search?.scanned ?? 0 })}` })
                    : null,
                  jsx('button', { className: 'dsha-btn', onClick: () => setFilter(''), children: t('action.clearFilter') }),
                ] })
              }
              return jsxs(Fragment, {
                children: [
                  jsxs('div', { className: 'dsha-search-band', children: [
                    jsx('span', { className: 'dsha-stat-pill', children: `🔍 ${interpolate(t('search.results'), { n: results.length })}` }),
                    jsx('span', { className: 'dsha-subtitle', children: t('search.scope') }),
                    search?.truncated === true ? jsx('span', { className: 'dsha-subtitle', children: `⚠️ ${
                      (search?.scanCapped === true || search?.depthCapped === true) && results.length < 200
                        ? interpolate(t('search.hint.incomplete'), { n: search?.scanned ?? 0 })
                        : interpolate(t('search.hint.truncated'), { n: 200 })
                    }` }) : null,
                    jsx('button', { className: 'dsha-btn', style: { marginLeft: 'auto' }, onClick: () => setFilter(''), children: `${t('action.clearFilter')}「${query}」` }),
                  ] }),
                  view === 'card'
                    ? jsx('div', { className: 'dsha-grid', children: results.map((result) => {
                        const { parent, name } = splitPath(result.path)
                        return jsx(Card, {
                          entry: { name, type: result.type, size: result.size, mtimeMs: result.mtimeMs, hidden: result.hidden },
                          path: parent, ...shared,
                        }, result.path)
                      }) })
                    : jsx('div', { className: 'dsha-list', children: results.map((result) => jsx(SearchRow, { result, ...shared }, result.path)) }),
                ],
              })
            }
            if (loading) {
              return view === 'list'
                ? jsx('div', { className: 'dsha-skeleton-list', children: [0, 1, 2, 3, 4, 5, 6, 7].map((n) => jsx('div', { className: 'dsha-skeleton-row' }, n)) })
                : jsx('div', { className: 'dsha-skeleton', children: [0, 1, 2, 3, 4, 5, 6, 7].map((n) => jsx('div', { className: 'dsha-skeleton-card' }, n)) })
            }
            if (error !== null) {
              return jsxs('div', { className: 'dsha-state', children: [
                jsx('div', { className: 'dsha-empty-emoji', children: '🧯' }),
                jsx('div', { className: 'dsha-empty-title dsha-error', children: t('error.title') }),
                jsx('div', { className: 'dsha-empty-hint', children: error }),
                jsx('button', { className: 'dsha-btn dsha-btn-primary', onClick: () => void load(pathRef.current), children: `⟳ ${t('action.retry')}` }),
              ] })
            }
            if (entries.length === 0) {
              return jsxs('div', { className: 'dsha-state', children: [
                jsx('div', { className: 'dsha-empty-emoji', children: '🌈' }),
                jsx('div', { className: 'dsha-empty-title', children: t('empty.title') }),
                jsx('div', { className: 'dsha-empty-hint', children: t('empty.hint') }),
                rootInfo?.root !== undefined ? jsx('div', { className: 'dsha-empty-hint', title: rootInfo.root, children: `📂 ${rootInfo.root}` }) : null,
              ] })
            }
            return jsxs(Fragment, {
              children: [
                view === 'card'
                  ? jsx('div', { className: 'dsha-grid', children: entries.map((entry) => jsx(Card, { entry, path, ...shared }, entry.name)) })
                  : jsxs('div', { className: 'dsha-list', children: [
                      jsxs('div', { className: `dsha-row dsha-row-head${batchMode ? ' dsha-batch-active' : ''}`, children: [
                        batchMode ? jsx('div', {}) : null,
                        jsx('div', { children: t('column.name') }),
                        jsx('div', { className: 'dsha-num-right', children: t('column.size') }),
                        jsx('div', { children: t('column.mtime') }),
                        jsx('div', {}),
                      ] }),
                      entries.map((entry) => jsx(ListRow, { entry, path, ...shared }, entry.name)),
                    ] }),
                listing?.truncated === true ? jsx('div', { className: 'dsha-hint', children: `⚠️ ${t('hint.truncated')}` }) : null,
                hiddenCodeCount > 0 ? jsx('div', { className: 'dsha-hint', children: `🙈 ${interpolate(t('hint.codeHidden'), { n: hiddenCodeCount })}` }) : null,
              ],
            })
          })(),
        ] }),
        preview !== null ? jsx(PreviewOverlay, {
          preview, t,
          onOpenEntry: (child) => { void openEntry(null, child) },
          onDismiss: () => setPreview(null),
        }) : null,
        dialog?.kind === 'rename' ? jsx(NameFormModal, {
          key: `rename:${dialog.path}`,
          title: `✏️ ${t('rename.title')}`, label: t('rename.label'), initial: dialog.entry.name,
          confirmLabel: t('action.confirm'), onConfirm: confirmDialog, onDismiss: dismissDialog,
        }) : null,
        dialog?.kind === 'mkdir' ? jsx(NameFormModal, {
          key: 'mkdir',
          title: `📁 ${t('mkdir.title')}`, label: t('mkdir.label'), initial: '',
          confirmLabel: t('action.confirm'), onConfirm: confirmDialog, onDismiss: dismissDialog,
        }) : null,
        dialog?.kind === 'settings' ? jsx(SettingsModal, {
          key: 'settings',
          rootInfo, t,
          onPick: () => pickDirectory?.() ?? Promise.reject(new Error('picker unavailable')),
          onSave: saveRoot,
          onDismiss: dismissDialog,
        }) : null,
        dialog?.kind === 'guide' ? jsx(Modal, {
          key: 'guide',
          title: `📘 ${t('guide.title')}`,
          onDismiss: dismissDialog,
          size: 'wide',
          children: jsxs(Fragment, { children: [
            jsx(UsageGuide, { t, root: rootInfo?.root, home: rootInfo?.home, prompt: t('guide.prompt'), compact: true }),
            jsxs('div', { className: 'dsha-modal-actions', children: [
              jsx('button', { className: 'dsha-btn dsha-btn-primary', onClick: dismissDialog, children: t('guide.closed') }),
            ] }),
          ] }),
        }) : null,
        dialog?.kind === 'trash' ? jsx(Modal, {
          title: `🗑 ${t('confirm.trash.title')}`, danger: false, onDismiss: dismissDialog,
          autoFocusSelector: '.dsha-btn-danger',
          children: jsxs(Fragment, {
            children: [
              jsx('div', { className: 'dsha-modal-body', children: interpolate(
                dialog.entry.type === 'directory' ? t('confirm.trash.body.dir') : t('confirm.trash.body.file'),
                { name: dialog.entry.name },
              ) }),
              jsxs('div', { className: 'dsha-modal-actions', children: [
                jsx('button', { className: 'dsha-btn', onClick: dismissDialog, children: t('action.cancel') }),
                jsx('button', { className: 'dsha-btn dsha-btn-primary', onClick: () => void confirmDialog(), children: `🗑 ${t('confirm.trash.title')}` }),
              ] }),
            ],
          }),
        }) : null,
        dialog?.kind === 'batch-trash' ? jsx(Modal, {
          title: `🗑 ${t('batch.trash')}`, danger: false, onDismiss: dismissDialog,
          autoFocusSelector: '.dsha-btn-danger',
          children: jsxs(Fragment, {
            children: [
              jsx('div', { className: 'dsha-modal-body', children: interpolate(t('batch.confirmTrash'), { n: dialog.count }) }),
              jsxs('div', { className: 'dsha-modal-actions', children: [
                jsx('button', { className: 'dsha-btn', onClick: dismissDialog, children: t('action.cancel') }),
                jsx('button', { className: 'dsha-btn dsha-btn-danger', onClick: () => void confirmDialog(), children: `🗑 ${t('batch.trash')}` }),
              ] }),
            ],
          }),
        }) : null,
        dialog?.kind === 'batch-move' ? jsx(NameFormModal, {
          key: 'batch-move',
          title: `📦 ${t('batch.move.title')}`, label: t('batch.move.label'), initial: '',
          confirmLabel: t('action.confirm'), onConfirm: confirmBatchMove, onDismiss: dismissDialog,
        }) : null,
        notice !== null ? jsx('div', { className: 'dsha-toast', role: 'status', children: notice }) : null,
      ] })
    }

    // --- apply ---------------------------------------------------------------------

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-artifacts: dictionaries')
      const t = ctx.locale.bind(NS)

      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 90,
        label: () => t('panel.label'),
        locale: NS,
      }, PanelIcon))

      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
        locale: NS,
        // The system folder picker is resolved lazily at render time, NOT
        // declared as a module-level inject: a required missing service would
        // keep the whole client module inactive and the sidebar entry would
        // vanish. Without the picker the settings dialog still offers the
        // manual path input.
        inject: () => ({
          pickDirectory: () => {
            const service = ctx.get('uiWorkspace')
            if (service === undefined || typeof service.pickDirectory !== 'function') {
              return Promise.reject(new Error('picker unavailable'))
            }
            return service.pickDirectory()
          },
        }),
      }, ArtifactsPanel))
    }

    exports.apply = apply
    exports.inject = ['slots', 'locale']
    exports.ArtifactsPanel = ArtifactsPanel
    exports.PanelIcon = PanelIcon
    exports.isTransientFile = isTransientFile
    exports.fetchSearch = fetchSearch
    exports.fetchSearchByWalk = fetchSearchByWalk
    exports.fetchList = fetchList
    return module.exports
  },
})
