# 妖居小憇

[博客首页](https://ye1f.xin/) · [订阅文章](https://ye1f.xin/atom.xml) · [备用入口](https://y211719168.github.io/)

本站使用 Hexo 7.3.0 和 Butterfly 5.3.5。在项目根目录打开终端。首次从 GitHub 下载源码后，运行 `npm ci` 安装依赖。

## 写作和预览

1. 运行 `npx hexo new draft "文章标题"`，用编辑器打开 `source/_drafts/文章标题.md`。
2. 在第二条 `---` 下面写正文。运行 `npm run server -- --draft --ip 127.0.0.1`，访问 [本机预览](http://127.0.0.1:4000/)。按 Ctrl+C 停止。
3. 确认可以公开后，运行 `npx hexo publish "文章标题"`，将草稿移到 `source/_posts/`。这一步只在本地生效。

Git 默认忽略 `source/_drafts/`，请单独备份。只在准备公开时将图片放入 `source/img/`，这里的图片会随网站发布。

## 全站毛玻璃

首页、文章页、归档等页面的主体和侧栏共用[毛玻璃样式](themes/butterfly/layout/includes/head/glass.css)。浅色和深色卡片的底色不透明度均为 40%，背景模糊 18px，描边宽 2px。调整 `--glass-opacity` 可改变底色不透明度，`--glass-edge` 控制描边颜色。版权说明和 Twikoo 评论框沿用卡片配色，独立阅读模式保留原样。

全站卡片使用白边白字。浅色模式只压低卡片背后的亮度，保留原背景和各页封面。在 `_config.butterfly.yml` 中将 `canvas_nest.enable` 设为 `false`，全站关闭背景粒子和连线。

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
