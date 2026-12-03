import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildFeedbackIssue,
  syncFeedbackIssues,
} from './feedback-issues.mjs'

const sampleInput = {
  feedbackId: 'FB-20261102-ABC12345',
  feedback: {
    category: 'bug',
    content: '打开素材预览时出现异常。',
    contact: 'private@example.com',
    app: {
      version: '1.4.1',
      packaged: true,
      platform: 'darwin',
      arch: 'arm64',
      osRelease: '26.1',
      locale: 'zh',
      libraryOpen: true,
    },
    diagnostics: [{
      timestamp: '2026-11-02T01:00:00.000Z',
      level: 'warn',
      action: 'preview.open',
      message: 'Preview failed',
    }],
  },
  attachmentUrls: ['https://feedback.example.test/feedback-assets/image.png'],
}

test('builds an issue with environment, diagnostics and images but no contact details', () => {
  const issue = buildFeedbackIssue(sampleInput)

  assert.match(issue.title, /OrcaBox 问题反馈 · v1\.4\.1/)
  assert.match(issue.body, /FB-20261102-ABC12345/)
  assert.match(issue.body, /darwin/)
  assert.match(issue.body, /Preview failed/)
  assert.match(issue.body, /!\[OrcaBox feedback image 1\]/)
  assert.doesNotMatch(issue.body, /private@example\.com/)
})

test('creates a GitHub issue using the server-side token and returns its URL', async () => {
  let request
  const result = await syncFeedbackIssues(sampleInput, {
    env: {
      ORCABOX_FEEDBACK_ISSUE_PROVIDER: 'github',
      ORCABOX_FEEDBACK_GITHUB_TOKEN: 'github-secret',
      ORCABOX_FEEDBACK_GITHUB_REPOSITORY: 'GarryGit888/Orcabox',
    },
    fetchImpl: async (url, options) => {
      request = { url, options }
      return new Response(JSON.stringify({
        html_url: 'https://github.com/GarryGit888/Orcabox/issues/42',
      }), { status: 201 })
    },
  })

  assert.equal(request.url, 'https://api.github.com/repos/GarryGit888/Orcabox/issues')
  assert.equal(request.options.headers.Authorization, 'Bearer github-secret')
  assert.equal(JSON.parse(request.options.body).title.includes('v1.4.1'), true)
  assert.deepEqual(result, {
    issueUrls: ['https://github.com/GarryGit888/Orcabox/issues/42'],
    issueErrors: [],
  })
})

test('creates a CNB issue at its documented repository endpoint', async () => {
  let request
  const result = await syncFeedbackIssues(sampleInput, {
    env: {
      ORCABOX_FEEDBACK_ISSUE_PROVIDER: 'cnb',
      ORCABOX_FEEDBACK_CNB_TOKEN: 'cnb-secret',
      ORCABOX_FEEDBACK_CNB_REPOSITORY: 'garrykai/orcabox',
    },
    fetchImpl: async (url, options) => {
      request = { url, options }
      return new Response(JSON.stringify({ number: '18' }), { status: 201 })
    },
  })

  assert.equal(request.url, 'https://api.cnb.cool/garrykai/orcabox/-/issues')
  assert.equal(request.options.headers.Authorization, 'Bearer cnb-secret')
  assert.deepEqual(result, {
    issueUrls: ['https://cnb.cool/garrykai/orcabox/-/issues/18'],
    issueErrors: [],
  })
})

test('auto mode skips issue sync until a provider token is configured', async () => {
  let requestCount = 0
  const result = await syncFeedbackIssues(sampleInput, {
    env: { ORCABOX_FEEDBACK_ISSUE_PROVIDER: 'auto' },
    fetchImpl: async () => {
      requestCount += 1
      throw new Error('should not be called')
    },
  })

  assert.equal(requestCount, 0)
  assert.deepEqual(result, { issueUrls: [], issueErrors: [] })
})

test('keeps a successful provider result when the other provider fails', async () => {
  const result = await syncFeedbackIssues(sampleInput, {
    env: {
      ORCABOX_FEEDBACK_ISSUE_PROVIDER: 'both',
      ORCABOX_FEEDBACK_GITHUB_TOKEN: 'github-secret',
      ORCABOX_FEEDBACK_GITHUB_REPOSITORY: 'GarryGit888/Orcabox',
      ORCABOX_FEEDBACK_CNB_TOKEN: 'cnb-secret',
      ORCABOX_FEEDBACK_CNB_REPOSITORY: 'garrykai/orcabox',
    },
    fetchImpl: async (url) => {
      if (url.includes('api.github.com')) {
        return new Response(JSON.stringify({
          html_url: 'https://github.com/GarryGit888/Orcabox/issues/42',
        }), { status: 201 })
      }
      return new Response(JSON.stringify({ message: 'permission denied' }), { status: 403 })
    },
  })

  assert.deepEqual(result.issueUrls, ['https://github.com/GarryGit888/Orcabox/issues/42'])
  assert.deepEqual(result.issueErrors, ['CNB: CNB returned HTTP 403. permission denied'])
})

test('reports incomplete explicit provider configuration without sending credentials', async () => {
  const result = await syncFeedbackIssues(sampleInput, {
    env: {
      ORCABOX_FEEDBACK_ISSUE_PROVIDER: 'github',
      ORCABOX_FEEDBACK_GITHUB_TOKEN: 'github-secret',
    },
    fetchImpl: async () => {
      throw new Error('should not be called')
    },
  })

  assert.equal(result.issueUrls.length, 0)
  assert.match(result.issueErrors[0], /GitHub repository must use the owner\/repository format/)
  assert.doesNotMatch(JSON.stringify(result), /github-secret/)
})
