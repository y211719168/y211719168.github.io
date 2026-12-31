# 妖居小憇

[博客首页](https://ye1f.xin/) · [订阅文章](https://ye1f.xin/atom.xml) · [备用入口](https://y211719168.github.io/)

本站使用 Hexo 7.3.0 和 Butterfly 5.3.5。在项目根目录打开终端。首次从 GitHub 下载源码后，运行 `npm ci` 安装依赖。

## 写作和预览

1. 运行 `npx hexo new draft "文章标题"`，用编辑器打开 `source/_drafts/文章标题.md`。
2. 在第二条 `---` 下面写正文。运行 `npm run server -- --draft --ip 127.0.0.1`，访问 [本机预览](http://127.0.0.1:4000/)。按 Ctrl+C 停止。
3. 确认可以公开后，运行 `npx hexo publish "文章标题"`，将草稿移到 `source/_posts/`。这一步只在本地生效。

Git 默认忽略 `source/_drafts/`，请单独备份。只在准备公开时将图片放入 `source/img/`，这里的图片会随网站发布。

## 文集与阅读

全站沿用固定的蓝紫渐变背景 [paper.webp](source/img/paper.webp)。首页与阅读页在此之上叠加较浓的暖色纸感遮罩，其他页面叠加较浅的暖色遮罩；深色模式沿用 Butterfly 的背景遮罩，书页另叠暖棕遮罩。

首页保留固定夜景，向下滚动进入对开文集。桌面版书本按可用尺寸的 95% 居中显示。按住目录右下角向左拖动可翻到友链与站点消息，从友链左下角向右拖动可翻回。短距离慢拖会回弹，按 Esc 取消。手机上可左右滑动，目录仍可上下滚动。也可以点击页脚或在书页内用键盘左右键翻页。开启系统的减少动态效果选项后直接切换。

手机单页翻动时，纸张折边跟随手指，文字保持原比例。快速轻扫或拖过约三成页宽后松手即可翻页。短距离慢拖松手或快速往回收会回弹。

### 修改站点内容

首页的分类、标签统计和对应导航会打开「站点消息」中的分类或标签。点击名称即可展开相关文章，再次点击收起。两组索引跟随正式文章自动更新，旧的分类和标签页面仍可通过原地址访问。

在写作台的「站点管理」中修改资料、封面、打字机文案、关于我、友链、社交链接、导航和页脚。草稿仅保存在写作台。核对仓库与分支后点「发布站点」，GitHub Actions 会在 main 分支收到提交时构建博客。发布站点不会提交文章草稿。

[站点配置](studio-site.json) 是这些内容的统一来源。[构建脚本](scripts/studio-content.js) 在生成页面时应用配置，覆盖对应的 Hexo 和 Butterfly 默认值。修改配置后重新构建或重启本地预览。「关于我」支持 Markdown 图片和链接，留空时自动使用站名、作者和签名。首页与「亲友」页按同一份友链顺序展示，旧的 link.yml 不再控制这两处。站点消息中的邮箱和 RSS 来自社交链接，文章数、构建时间、访问统计和版权截止年份自动生成。

书页内的链接只对颜色做过渡。调整 [翻页样式](themes/butterfly/source/reading/book.css) 后，检查翻回目录的第一帧，确认友链、头像和订阅入口已经随旧页隐藏，无法点击。

首页通过 `index_generator.per_page: 0` 在同一目录内滚动，归档分页独立。目录、订阅和翻篇链接由 Hexo 生成。仅将正式文章放入 `source/_posts/`，本地试读文件保留在仓库之外。

首页目录的文字直接排在原色书页上，右侧封面仅在文字区外渐隐。斜体序号与标题首行对齐，长标题只在末行给点线和日期留位，摘要另起一行。标题随目录宽度在 15 至 16 像素间调整。文章页保留暖色背景，桌面端书页宽度随窗口高度变化，最大 792 像素。在 1440 × 900 的窗口中，默认正文宽约 654 像素，每行约 35 个汉字。

电脑和手机的目录条目都占满可用行宽，右侧封面区域占 35%。封面高度随目录宽度在 82 至 108 像素之间调整，长标题自然换行，封面保持垂直居中。

文章标题和日期放在横幅左下角，点击可查看完整封面。默认封面的缩略图是 `source/img/cover.webp`，原图是 `source/img/cover-full.png`。新文章可在文首设置 `cover`。正文的二级标题（`##`）会出现在本篇目录中；文章有小标题时目录只列出小标题，没有小标题时才显示自动补充的「开篇」。拖动进度条跳转，点 Aa 设置字号、行距和纸张。阅读位置与偏好保存在当前浏览器。

正文按 Markdown 段落首行缩进两格；同一段落里用单个换行分开的每一行也会缩进，自动折行不再重复缩进。行首已有 `&emsp;` 等手写缩进时不会重复叠加。标题、引用、列表、表格和代码块保持原有排版。

文章中的引用块（`>`）保留左侧竖线，底色跟随纸张配色变化。默认米色纸张上显示浅暖棕色。

模板位于 [Butterfly 布局目录](themes/butterfly/layout)，[全站配色与落款](themes/butterfly/layout/includes/head/glass.css) 和 [文集样式与交互](themes/butterfly/source/reading) 分开维护。页脚标注基于 Butterfly 定制，年份随构建更新。

## 发布到 GitHub Pages

在 `main` 分支运行以下命令，把文件名换成实际文章名。如有新图片，请单独添加要公开的文件。提交前检查暂存列表。

```sh
npm run build
git add -- "source/_posts/文章标题.md"
git diff --cached --name-only
git commit -m "发布文章"
git push origin main
```

[GitHub Actions](https://github.com/y211719168/y211719168.github.io/actions) 会自动生成并部署网页。无需提交 `public/`。

## 评论

Twikoo 2.0.22 运行在 Cloudflare Workers，评论保存在 D1。日常写作无需重新部署评论服务。升级时请同步更新 npm 依赖 `twikoo`、`_config.butterfly.yml` 中的 `CDN.option.twikoo` 和服务端版本。服务地址由 `twikoo.envId` 指定。

## 加载速度与域名

构建时 `scripts/local-assets.js` 从 npm 依赖中复制脚本、样式和字体到 `public/pluginsSrc/`。常用图标字体精简后嵌入 `blog.min.css`，其他图标可回退到全量字体。新增常用图标时可补充 `iconCSS` 中的名称。访问量统计仍由不蒜子异步提供。

[博客主域名](https://ye1f.xin/) 使用 Cloudflare Worker `ye1f-blog`，从公开的 GitHub Pages 读取内容。GitHub Pages 保留原网址，不要将其重定向到新域名，以免循环。新域名上的文章链接、订阅和评论地址由 `edge/worker.mjs` 改写。只有修改该文件才需要另行部署 Worker。博客照常推送到 main 即可。

- 页面在 Cloudflare 缓存 2 分钟，静态文件缓存 1 天。更新同名图片或脚本时请更换文件名或更新查询参数 `v`。
- 首页预加载 AVIF 封面，旧浏览器回退到 WebP。更换封面时同步更新 `source/img/` 中的 `header` 和 `header-small` 两种尺寸、两种格式。宽度不超过 768 像素时使用小图。
- 启用评论的文章会提前连接评论服务。距评论区约 500 像素时开始加载 Twikoo。
- [写作台](https://admin.ye1f.xin/) 和 [评论接口](https://comment.ye1f.xin/) 单独绑定原有 Worker，不经过博客缓存。两个服务的原地址仍有效。
- 绑定由 Cloudflare 管理。发生访问异常时可先使用 GitHub Pages 备用入口，再检查三个 Worker 的自定义域名状态。
