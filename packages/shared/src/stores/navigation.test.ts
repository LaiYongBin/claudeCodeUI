import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

describe('useNavigationStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('addRecentProject - 应添加到 recentProjects 列表', async () => {
    const { useNavigationStore } = await import('./navigation')
    const store = useNavigationStore()

    store.addRecentProject('/home/user/projects/my-app')

    expect(store.recentProjects).toHaveLength(1)
    expect(store.recentProjects[0].path).toBe('/home/user/projects/my-app')
    expect(store.recentProjects[0].name).toBe('my-app')
  })

  it('addRecentProject - 重复路径应去重并移到最前', async () => {
    const { useNavigationStore } = await import('./navigation')
    const store = useNavigationStore()

    store.addRecentProject('/home/user/projects/app-a')
    store.addRecentProject('/home/user/projects/app-b')
    store.addRecentProject('/home/user/projects/app-a')

    expect(store.recentProjects).toHaveLength(2)
    expect(store.recentProjects[0].path).toBe('/home/user/projects/app-a')
    expect(store.recentProjects[1].path).toBe('/home/user/projects/app-b')
  })

  it('addRecentProject - 超过 10 个时应截断到最多 10 个', async () => {
    const { useNavigationStore } = await import('./navigation')
    const store = useNavigationStore()

    for (let i = 1; i <= 12; i++) {
      store.addRecentProject(`/home/user/projects/app-${i}`)
    }

    expect(store.recentProjects).toHaveLength(10)
    // 最新添加的应在最前面
    expect(store.recentProjects[0].name).toBe('app-12')
  })

  it('searchAll - 大小写不敏感搜索会话', async () => {
    const { useNavigationStore } = await import('./navigation')
    const store = useNavigationStore()

    store.addRecentSession({
      id: '1',
      title: 'My TypeScript Project',
      workDir: '/home/user/ts-project',
      projectName: 'ts-project',
    })
    store.addRecentSession({
      id: '2',
      title: 'React Application',
      workDir: '/home/user/react-app',
      projectName: 'react-app',
    })

    const results = store.searchAll('TYPESCRIPT')
    expect(results.sessions).toHaveLength(1)
    expect(results.sessions[0].id).toBe('1')
  })

  it('searchAll - 大小写不敏感搜索项目', async () => {
    const { useNavigationStore } = await import('./navigation')
    const store = useNavigationStore()

    store.addRecentProject('/home/user/projects/VueProject')
    store.addRecentProject('/home/user/projects/react-app')

    const results = store.searchAll('vue')
    expect(results.projects).toHaveLength(1)
    expect(results.projects[0].name).toBe('VueProject')
  })

  it('searchAll - 空查询返回空结果', async () => {
    const { useNavigationStore } = await import('./navigation')
    const store = useNavigationStore()

    store.addRecentProject('/home/user/projects/app')

    const results = store.searchAll('')
    expect(results.sessions).toHaveLength(0)
    expect(results.projects).toHaveLength(0)
    expect(results.commands).toHaveLength(0)
  })

  it('searchAll - 空白查询返回空结果', async () => {
    const { useNavigationStore } = await import('./navigation')
    const store = useNavigationStore()

    store.addRecentProject('/home/user/projects/app')

    const results = store.searchAll('   ')
    expect(results.sessions).toHaveLength(0)
    expect(results.projects).toHaveLength(0)
  })
})
