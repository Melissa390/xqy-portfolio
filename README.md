# 徐芊妍 · 三维互动作品集

静态网站，发布目录为仓库根目录。入口是 index.html。使用原生 HTML、CSS 和 JavaScript 模块，无需打包。调试时需通过 HTTP 访问 GitHub Pages 或本地 HTTP 服务，不建议直接双击 HTML。

## 更新内容

- 首页、实习履历、联系方式、照片标题在 index.html 中。日常相册按页面中的图片顺序加载，data-caption 控制可见名称。
- 三个项目共用 js/projects.js。数组顺序决定章节顺序和详情页翻页。number 保留原项目编号，scene 指向原场景。summary 和 detailSummary 分别用于卡片和详情。详情页根据 case.html 的 project 参数显示对应内容。frames 中的两个数字分别是原图起点占图高的比例和预览框的高宽比。替换设计稿时需同步调整预览框以及模型画布的取景范围。
- js/main.js 根据章节在文档中的实际位置计算进度。js/renderer.js 使用统一的透视相机运动曲线和画面混合器。
- 支持 WebGL 2 时渲染六个场景。兼容模式使用同一套模型离线渲染的透明前景 model0–5 和背景 sky0–5，按滚动进度合成。修改模型外观后需要更新相应预渲染资源。
- 原始图文和简历含个人资料。公开发布时，任何持有链接的人均能访问网站及附件。

## 来源

参照郭文鹏授权的冬季版个人作品集及其原生场景源码改编。来源 https://github.com/1paopao750/11/tree/1bf788e833147ecb04dfbbb12cca81a3366bfb9e 。该站说明基础场景源自 Shopify Winter 2026 公开前端。此处仅适配个人展览场景、布局样式、相机运动与工牌模块，重写了原生滚动和渲染接入，并为营销海报制作了独立的三维场景。该项目仅用于个人作品集展示。作品、照片及履历由徐芊妍提供。Three.js r181 的 MIT 许可证位于 js/LICENSE。

## GitHub Pages

将此目录内的文件上传到新仓库，在 Settings → Pages 中选择 Deploy from a branch、main 和 /(root)，保存。
