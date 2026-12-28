import type { CookieBannerCopy } from './cookie-banner-copy';

/** Keyvo's Chinese consent copy, kept apart from the upstream catalogue. */
export const ZH_COOKIE_BANNER_COPY: CookieBannerCopy = {
  title: 'Cookie 与隐私',
  body:
    '我们使用必要的 Cookie 来保证网站运行。在获得您的同意后，我们将启用分析以改进产品，并使用广告标签进行营销效果衡量。您可以随时更改您的选择。',
  actions: {
    acceptAll: '全部接受',
    rejectAll: '全部拒绝',
    manageChoices: '管理偏好',
    hideChoices: '收起选项',
    savePreferences: '保存偏好',
    saving: '保存中…',
  },
  preferences: {
    title: '偏好设置',
    analytics: {
      title: '分析 Cookie',
      body: '帮助我们统计使用情况并优化产品功能。',
    },
    ads: {
      title: '广告 Cookie',
      body: '衡量营销活动效果并提升相关性。',
    },
  },
  errors: {
    loadVersion: '加载 Cookie 政策版本失败',
    save: '无法保存您的偏好设置。',
  },
};

/** Home notice: body, open settings, close settings, details. */
export const ZH_HOME_COOKIE_NOTICE = ['网站运行只需要必要 Cookie。访问统计和广告效果衡量由你决定是否开启。', '设置', '关闭', '详情'] as const;
