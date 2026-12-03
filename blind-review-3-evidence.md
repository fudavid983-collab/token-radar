# Q24 盲评 #3 复核证据

主线为 `315af75224363ff90e468ad1b9671d15a9750dc2`，变体 C 为 `963ef9677c21649477bbed98810799b6743fb917`。复核使用官方 dev kit 的 2026-11-14 冻结快照，共 758 个唯一协议 slug，其中 40 个列入 watchlist。两个提交内的快照和 vendor 库均与 kit 逐字节一致。[官方 kit](https://make.fun/c/token-radar-01/kit) · [快照必选名单](input/snapshot.json#L13687-L13728) · [前次四份榜单的完整指纹](https://github.com/fudavid983-collab/token-radar/blob/cfab31bb30d6a672369f2e68e094112d97f12e7b/blind-review-3.md)

| 官方 kit 文件 | SHA-256 |
| --- | --- |
| `RULES.txt` | `91bc3d212eb2c9726aadc8d62e0dc76f73dda909354e1d7e65f70fe99f2fa8c7` |
| `input/snapshot.json` | `42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393` |
| `starter/vendor/makefun-board.ts` | `9ca51b6e5cd84fe46cb0efa61e2ea99365a1fb0e21f2b75e6007f977f0dc326e` |

## 四份榜单覆盖

逐份解析提交内根榜单和实际密封输出，只用每行的顶层 `slug` 与官方 watchlist 及协议全集求交集。C 根榜单是历史评分数组。表内「缺」表示该 slug 不在根榜单中。两个密封榜单的 150 个 slug、对应名次和美元估值均一致，每个输出行保留快照对应记录的全部 10 个原始字段。主线根榜单与其密封榜单逐字节一致。[主线根榜单](https://github.com/fudavid983-collab/token-radar/blob/315af75224363ff90e468ad1b9671d15a9750dc2/board.json#L1) · [C 根榜单](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/board.json#L1-L12)

| 榜单 | 行 / 唯一 slug | 命中 / 必选 | 快照外 slug | 字节 | SHA-256 |
| --- | ---: | ---: | ---: | ---: | --- |
| 主线密封 | 150/150 | 40/40 | 0 | 231,828 | `d480cc01870aa41b131ba749e01a9f2a670cccbbfb5c8a01f9091f909debd3c1` |
| C 密封 | 150/150 | 40/40 | 0 | 159,275 | `29ba59926c3454e1b7406c9e02ea02b3ca85985f643e7e7a645edb113d4e5a6e` |
| 主线根文件 | 150/150 | 40/40 | 0 | 231,828 | `d480cc01870aa41b131ba749e01a9f2a670cccbbfb5c8a01f9091f909debd3c1` |
| C 根文件 | 150/150 | 20/40 | 49 | 183,946 | `4c9c5ec42bae79e784622b45b28a66eea57b3177cbd44cf0439c245f33d447e5` |

| 官方必选 slug | 主线密封名次 | C 密封名次 | 两版密封估值（USD） | 主线根榜单名次 | C 根榜单名次 |
| --- | ---: | ---: | ---: | ---: | ---: |
| `armitage-by-wintermute` | 14 | 14 | 307,825,149 | 14 | 76 |
| `axis` | 61 | 61 | 21,747,522 | 61 | 缺 |
| `b14g` | 39 | 39 | 31,820,423 | 39 | 缺 |
| `bittensor-dtao` | 5 | 5 | 1,196,642,521 | 5 | 缺 |
| `clearstar` | 12 | 12 | 481,231,610 | 12 | 8 |
| `curvance` | 75 | 75 | 11,180,557 | 75 | 58 |
| `doppler-finance` | 63 | 63 | 18,026,773 | 63 | 缺 |
| `ember` | 53 | 53 | 24,733,598 | 53 | 24 |
| `firelight` | 89 | 89 | 8,614,139 | 89 | 缺 |
| `galaxy-curation` | 13 | 13 | 386,697,192 | 13 | 54 |
| `gami-labs` | 17 | 17 | 187,733,360 | 17 | 112 |
| `gauntlet` | 2 | 2 | 4,693,180,017 | 2 | 1 |
| `hive-protocol` | 11 | 11 | 601,586,574 | 11 | 缺 |
| `hyperithm` | 9 | 9 | 659,313,639 | 9 | 13 |
| `infinifi` | 148 | 148 | 91,196 | 148 | 缺 |
| `k3-capital` | 10 | 10 | 617,883,538 | 10 | 11 |
| `keyrock` | 16 | 16 | 247,112,266 | 16 | 104 |
| `lagoon` | 112 | 112 | 2,891,999 | 112 | 6 |
| `lightning-network` | 42 | 42 | 30,474,847 | 42 | 缺 |
| `lofty` | 47 | 47 | 27,790,127 | 47 | 缺 |
| `mezo-earn` | 90 | 90 | 8,409,672 | 90 | 缺 |
| `noble` | 15 | 15 | 251,316,058 | 15 | 缺 |
| `nonce-capital` | 3 | 3 | 1,528,365,011 | 3 | 缺 |
| `onre` | 76 | 76 | 11,094,638 | 76 | 70 |
| `opentrade` | 88 | 88 | 8,674,410 | 88 | 缺 |
| `plume-vaults` | 22 | 22 | 85,294,485 | 22 | 缺 |
| `r25` | 24 | 24 | 79,919,127 | 24 | 缺 |
| `reti-pooling` | 68 | 68 | 12,982,496 | 68 | 缺 |
| `rockawayx` | 8 | 8 | 870,126,711 | 8 | 12 |
| `saturn` | 51 | 51 | 26,135,135 | 51 | 缺 |
| `steakhouse-financial` | 1 | 1 | 8,192,336,959 | 1 | 4 |
| `symbiotic` | 30 | 30 | 55,106,874 | 30 | 缺 |
| `tori-finance` | 57 | 57 | 23,994,373 | 57 | 缺 |
| `tulipa-capital` | 18 | 18 | 155,888,878 | 18 | 18 |
| `tydro` | 85 | 85 | 9,127,978 | 85 | 40 |
| `upshift` | 82 | 82 | 9,541,956 | 82 | 5 |
| `usdd` | 91 | 91 | 8,393,850 | 91 | 29 |
| `valos` | 44 | 44 | 29,216,849 | 44 | 缺 |
| `veda` | 84 | 84 | 9,160,823 | 84 | 3 |
| `yuzu-money` | 81 | 81 | 9,696,236 | 81 | 39 |

## 密封输出清单

每版在独立容器内运行一次 `node main.ts`，使用 Node 22.23.5 镜像（`sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb`），关闭网络，根文件系统与 `/bot`、`/input` 只读，只有挂载的 `/output` 用于交付。运行上限设为 1 CPU、1024 MiB、64 进程及 120 秒，密封运行未安装项目依赖。此处记录的是收尾复核生成的文件。旧记录可逐字节对应两份榜单，主线 dossier 另与 #35 的已提交文件逐字节相同。C 的 dossier 以本次重建和输出清单为证。[官方提交运行约定](https://make.fun/api/competitions/token-radar-01?submissions=summary) · [#35 已提交的 dossier](https://github.com/fudavid983-collab/token-radar/blob/315af75224363ff90e468ad1b9671d15a9750dc2/dossier.json#L1)

### 主线

| `/output` 下的文件 | 字节 | SHA-256 |
| --- | ---: | --- |
| `board.json` | 231,828 | `d480cc01870aa41b131ba749e01a9f2a670cccbbfb5c8a01f9091f909debd3c1` |
| `dashboard/app.js` | 20,244 | `79bd1a5fe6a8e5cba5dc343a944483beaac09e8968309e2ca3881aa9fdfb97c0` |
| `dashboard/index.html` | 4,637 | `22f3a996b7a6a179830553b0ca445ff81c040b50a86d8b11519c32f6a1884a1b` |
| `dashboard/protocol-detail.js` | 6,166 | `6f211047da72a360d3c364018e00c1068370910bf707bfeddcb8056cb0d44580` |
| `dashboard/story-data.js` | 409 | `1484ad4bdbb1319b5a350d43bb3ce9507432fbfe8b93b8fab745fddbe5edd47d` |
| `dashboard/style.css` | 18,534 | `4e2359356329a98fa4d72ff017c6d95a2015d4c3b0d94319018e5a8676230a2f` |
| `dashboard/view-data.js` | 231,854 | `49bca0093a15bf4da362c3678e2e18f660c39e5a9d5b080393dac1e9549025e4` |
| `data.js` | 231,854 | `49bca0093a15bf4da362c3678e2e18f660c39e5a9d5b080393dac1e9549025e4` |
| `dossier.json` | 589,710 | `b6e1708d38a3fe60b2e4c926d651b30b96644cf44f45bc89f8c5e1b68d565821` |
| `screenshots/1-board.png` | 132,234 | `1425bd9eb2bff9714416569cda2cdde80807f397d8bd6e3e004d8099555bb60a` |
| `screenshots/2-detail.png` | 133,202 | `04958743af8f3a2a83478730a5cbe848835f6d974a1c43d2d865b7039fa0223e` |
| `screenshots/3-filtered.png` | 137,589 | `f7a3d67b2e8b5c3e104905dfb8b14507701097249c30d4fafb6793e1c11011ab` |

### 变体 C

| `/output` 下的文件 | 字节 | SHA-256 |
| --- | ---: | --- |
| `board.json` | 159,275 | `29ba59926c3454e1b7406c9e02ea02b3ca85985f643e7e7a645edb113d4e5a6e` |
| `dashboard/app.js` | 17,159 | `1d4c1037b34cc064c8adec8f53198860906cd02af8e8f295e70a0c6e9fc9e8df` |
| `dashboard/index.html` | 2,529 | `89082df1d9976c7ccbe83896576a286829b99a8d84d51432a1cfa690eebfec95` |
| `dashboard/style.css` | 16,698 | `afaea52c14cfd8746f69593be337375e0846dc7afc7f6d34b38f4f131e61b70b` |
| `data.js` | 159,301 | `cf2c2846f68f10eaae3202969c7de32602a3245f9644e1e4500dc9cfb4ca8a7d` |
| `dossier.json` | 573,970 | `cb6a02ed6852e43f6c11bd461ba3e22b780ac56bb600c0c331df0c0de54f1193` |
| `screenshots/1-board.png` | 126,367 | `0bc1e4b104d951417698930553052328858c8d26a712a2802829e196e9efd525` |
| `screenshots/2-detail.png` | 158,456 | `eb3528e6da497bf651bcb7f771b2522eae757d792e6a6cef5a6613afd48565e7` |
| `screenshots/3-filtered.png` | 117,123 | `b7aa3f80e0b3364e3a996a2f6ba3389d0fd688e0b6187b483aa356926ea65550` |

两份 dossier 均与从对应输出目录独立调用官方 kit 库 `buildDossier(dir, { text_max_bytes: 65536 })` 的结果逐字节相同。三张图均为完整可解码的 1440 × 810 PNG，嵌入图片解码后的字节、声明的哈希与输出文件及同版提交内对应原图一致。主线的 dossier 正文为 50,519 字节，文件清单中有 `view-data.js`，其 231,854 字节单行数据未能放入源代码正文。C 的正文为 36,658 字节，`/output/data.js` 由密封页面通过 `../data.js` 加载，位置在 dossier 收录的 dashboard 目录之外。[官方库](vendor/makefun-board.ts#L218-L290) · [C 打包入口](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/src/dossier.ts#L22-L43)

## 离线页面和入口

主线用干净快照副本执行 `npm ci` 后，`node main.ts` 与 `npm run start` 均退出 0，后者含 `tsc --noEmit`。两种默认启动均生成 150 条估值榜行与 20 份历史详情。生成的根榜单及 `dashboard/view-data.js` 与对应密封文件逐字节相同。两版密封输出的 `data.js` 解包后与各自榜单逐行一致。

| Playwright 离线页面（Chromium 156.0.8078.79） | 首页行数 | 必选命中 | Risk Curators 筛选并按 TVL 排序 | 详情核对 | 方法页 | 外部请求 / 错误 |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| 主线仓库默认页 | 150 | 40/40 | 22/150 | 150/150 | 五个评分维度 | 0 / 0 |
| 主线密封页 | 150 | 40/40 | 22/150 | 150/150 | — | 0 / 0 |
| C 密封页 | 150 | 40/40 | 22/150 | 150/150 | — | 0 / 0 |

浏览器从本地文件响应同源请求。首页逐行核对 slug、名次和估值，检查筛选后的协议及顺序，打开每行详情核对标题、名次、估值及所有 farming 文本，再验证返回榜单。错误计数含页面异常、控制台错误和资源加载失败。[主线页面逻辑](dashboard/app.js#L363-L439) · [主线方法页](dashboard/methodology.html#L35-L45) · [C 密封页面逻辑](https://github.com/fudavid983-collab/token-radar/blob/963ef9677c21649477bbed98810799b6743fb917/dashboard/app.js#L313-L383)
