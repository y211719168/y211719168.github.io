# 妖居小憇

[博客首页](https://y211719168.github.io/) · [订阅文章](https://y211719168.github.io/atom.xml)

本站使用 Hexo 7.3.0 和 Butterfly 5.3.5。在项目根目录打开终端。首次从 GitHub 下载源码后，运行 `npm ci` 安装依赖。

## 写作和预览

1. 运行 `npx hexo new draft "文章标题"`，用编辑器打开 `source/_drafts/文章标题.md`。
2. 在第二条 `---` 下面写正文。运行 `npm run server -- --draft --ip 127.0.0.1`，访问 [本机预览](http://127.0.0.1:4000/)。按 Ctrl+C 停止。
3. 确认可以公开后，运行 `npx hexo publish "文章标题"`，将草稿移到 `source/_posts/`。这一步只在本地生效。

Git 默认忽略 `source/_drafts/`，请单独备份。只在准备公开时将图片放入 `source/img/`，这里的图片会随网站发布。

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

Twikoo 2.0.22 运行在 Cloudflare Workers，评论保存在 D1。日常写作无需重新部署评论服务。升级时请同步更新 `_config.butterfly.yml` 中的 `CDN.option.twikoo` 和服务端版本。服务地址由 `twikoo.envId` 指定。
