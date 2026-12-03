const CATEGORY_LABELS = {
  bug: '问题反馈',
  feature: '功能建议',
  experience: '体验问题',
  other: '其他反馈',
}

const ISSUE_REQUEST_TIMEOUT_MS = 12_000

export async function syncFeedbackIssues(
  input,
  {
    env = process.env,
    fetchImpl = globalThis.fetch,
  } = {},
) {
  const providerMode = String(env.ORCABOX_FEEDBACK_ISSUE_PROVIDER ?? 'auto').trim().toLowerCase()
  let providers

  if (providerMode === 'off' || providerMode === 'none') {
    return { issueUrls: [], issueErrors: [] }
  }
  if (providerMode === 'auto') {
    providers = ['github', 'cnb'].filter((provider) => Boolean(getProviderToken(provider, env)))
  } else if (providerMode === 'github' || providerMode === 'cnb') {
    providers = [providerMode]
  } else if (providerMode === 'both') {
    providers = ['github', 'cnb']
  } else {
    return {
      issueUrls: [],
      issueErrors: [`Issue provider configuration is invalid: ${providerMode}.`],
    }
  }

  const results = await Promise.all(providers.map(async (provider) => {
    try {
      const issueUrl = provider === 'github'
        ? await createGitHubIssue(input, { env, fetchImpl })
        : await createCnbIssue(input, { env, fetchImpl })
      return { issueUrl }
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Unknown error'
      return { issueError: `${provider === 'github' ? 'GitHub' : 'CNB'}: ${detail}` }
    }
  }))

  return {
    issueUrls: results.flatMap((result) => result.issueUrl ? [result.issueUrl] : []),
    issueErrors: results.flatMap((result) => result.issueError ? [result.issueError] : []),
  }
}

export function buildFeedbackIssue(input) {
  const { feedbackId, feedback, attachmentUrls = [] } = input
  const app = feedback?.app ?? {}
  const label = CATEGORY_LABELS[feedback?.category] ?? CATEGORY_LABELS.other
  const firstLine = String(feedback?.content ?? '').trim().split(/\r?\n/, 1)[0]
  const version = String(app.version ?? 'unknown')
  const title = `OrcaBox ${label} · v${version} · ${firstLine}`.slice(0, 250)
  const lines = [
    `> 由 OrcaBox 内置反馈面板提交 · 编号：${feedbackId}`,
    '',
    '### 反馈内容',
    String(feedback?.content ?? '').trim(),
    '',
    '### 应用与系统环境',
    `- OrcaBox：${escapeMarkdownInline(version)}${app.packaged ? '（正式版）' : '（开发版）'}`,
    `- 系统：${escapeMarkdownInline(app.platform ?? 'unknown')} ${escapeMarkdownInline(app.osRelease ?? '')}`,
    `- 架构：${escapeMarkdownInline(app.arch ?? 'unknown')}`,
    `- 语言：${escapeMarkdownInline(app.locale ?? 'unknown')}`,
    `- 资料库：${app.libraryOpen ? '已打开' : '未打开'}`,
  ]

  const diagnostics = Array.isArray(feedback?.diagnostics) ? feedback.diagnostics : []
  if (diagnostics.length > 0) {
    lines.push('', `### 近期诊断消息（${diagnostics.length} 条）`)
    diagnostics.forEach((entry) => {
      const timestamp = escapeMarkdownInline(entry?.timestamp ?? '')
      const level = escapeMarkdownInline(entry?.level ?? 'info')
      const action = escapeMarkdownInline(entry?.action ?? 'unknown')
      const message = entry?.message
        ? ` — ${escapeMarkdownInline(entry.message)}`
        : ''
      lines.push(`- ${timestamp} · \`${level}\` · \`${action}\`${message}`)
    })
  }

  const urls = Array.isArray(attachmentUrls) ? attachmentUrls.filter(Boolean) : []
  if (urls.length > 0) {
    lines.push('', `### 图片附件（${urls.length} 张）`)
    urls.forEach((url, index) => {
      lines.push(`![OrcaBox feedback image ${index + 1}](${url})`)
    })
  }

  return {
    title,
    body: lines.join('\n').slice(0, 60_000),
  }
}

async function createGitHubIssue(input, { env, fetchImpl }) {
  const token = requireProviderToken('github', env)
  const repository = validateRepository(env.ORCABOX_FEEDBACK_GITHUB_REPOSITORY, 'GitHub')
  const { title, body } = buildFeedbackIssue(input)
  const response = await fetchIssueApi(
    `https://api.github.com/repos/${repository}/issues`,
    {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'OrcaBox-Feedback',
      },
      body: JSON.stringify({ title, body }),
    },
    fetchImpl,
    'GitHub',
  )
  if (typeof response.html_url !== 'string') {
    throw new Error('GitHub did not return an Issue URL.')
  }
  return response.html_url
}

async function createCnbIssue(input, { env, fetchImpl }) {
  const token = requireProviderToken('cnb', env)
  const repository = validateRepository(env.ORCABOX_FEEDBACK_CNB_REPOSITORY, 'CNB')
  const { title, body } = buildFeedbackIssue(input)
  const response = await fetchIssueApi(
    `https://api.cnb.cool/${repository}/-/issues`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title, body }),
    },
    fetchImpl,
    'CNB',
  )
  const issueNumber = response.number
  if (typeof issueNumber !== 'string' && typeof issueNumber !== 'number') {
    throw new Error('CNB did not return an Issue number.')
  }
  return `https://cnb.cool/${repository}/-/issues/${encodeURIComponent(String(issueNumber))}`
}

async function fetchIssueApi(url, options, fetchImpl, providerLabel) {
  const response = await fetchImpl(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    signal: AbortSignal.timeout(ISSUE_REQUEST_TIMEOUT_MS),
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = typeof payload?.message === 'string'
      ? ` ${payload.message.slice(0, 240)}`
      : ''
    throw new Error(`${providerLabel} returned HTTP ${response.status}.${message}`)
  }
  return payload && typeof payload === 'object' ? payload : {}
}

function getProviderToken(provider, env) {
  const key = provider === 'github'
    ? 'ORCABOX_FEEDBACK_GITHUB_TOKEN'
    : 'ORCABOX_FEEDBACK_CNB_TOKEN'
  return String(env[key] ?? '').trim()
}

function requireProviderToken(provider, env) {
  const token = getProviderToken(provider, env)
  if (!token) {
    throw new Error(`${provider === 'github' ? 'GitHub' : 'CNB'} access token is not configured.`)
  }
  return token
}

function validateRepository(value, providerLabel) {
  const repository = String(value ?? '').trim()
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository)) {
    throw new Error(`${providerLabel} repository must use the owner/repository format.`)
  }
  return repository.split('/').map(encodeURIComponent).join('/')
}

function escapeMarkdownInline(value) {
  return String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/[\\`*_{}[\]()#+.!|<>]/g, '\\$&')
    .slice(0, 600)
}
