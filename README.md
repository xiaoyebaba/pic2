# 图片轮播

一个用图片链接驱动的极简轮播网页。

## 修改图片

公开展示的图片都在 `images.js`：

```js
window.CAROUSEL_IMAGES = [
  {
    src: "https://example.com/image.jpg",
    alt: "轮播图 1",
  },
];
```

新增或删除图片时，只改这个数组即可。图片文件不需要上传到 GitHub。

## GitHub Pages

发布到 GitHub 后，在仓库页面打开：

`Settings` -> `Pages` -> `Deploy from a branch` -> 选择 `main` 分支和 `/root` 目录。
