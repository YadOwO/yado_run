# 下次发布要做的事

<!-- 上线时要额外做的事（加环境变量、改 nginx、执行 SQL）一条一行写在这里，发布后会挪进 deploy/releases/ -->

- 芽豆账本 1.8 的法律文本一次上线：隐私政策、用户协议、共享清单（中英文共六份）已合在一起，包括 DeepSeek（可能用去掉身份的内容改进模型）、公告记录和赠送的会员、AI 照以前的记法记。要在 yado_hub 的公告开始收集记录之前上线，最晚和 yadoA 1.8 一起；六处 `updated` 已改成 2026-12-27，上线不是这天就再改（推到 `main` 后 Vercel 和广州镜像 `my.yadoapp.top` 会一起自动部署）
- 1.8 如果不带「AI 照以前的记法记」，上线前把隐私政策和共享清单里「记住的习惯」那几行去掉
- 「帮忙改进 AI」和赞踩的法律文本（隐私政策、共享清单中英文四份，官网常见问题一条，隐私边界博客中英文各一处）：这个功能随 yadoA 1.8 发布，和上面 1.8 的法律文本一次上线，先于 yado_ai
- 广州镜像 `my.yadoapp.top` 第一次自动部署，推 `main` 之前先确认下面几项（已经配好的跳过）：① 服务器 `8.134.128.170` 上把 `deploy/scripts/deploy-yado-run-cn.sh` 装到 `/opt/yado/scripts/deploy-yado-run-cn.sh` 并加可执行权限；② `/var/www/my.yadoapp.top-site` 已建好，`yado` 用户可写；③ `yado` 用户的 `authorized_keys` 里有部署公钥，并用 forced command 限制为只能执行这个脚本；④ GitHub 仓库 Secrets 里有对应的私钥 `CN_DEPLOY_SSH_KEY`；⑤ 用仓库里最新的 `deploy/nginx/my.yadoapp.top.conf` 覆盖 `/etc/nginx/sites-available/my.yadoapp.top`，`nginx -t` 通过后 reload（站点目录换成了 `/var/www/my.yadoapp.top-site/current`，第一次发布完成前大陆站会短暂打不开）。推完后看 Actions 里「部署官网到广州服务器」是否成功，再打开 `https://my.yadoapp.top/zh/works/yadoa/screenshot/` 确认不是 404（Vercel 会把大陆访客跳到这里）
