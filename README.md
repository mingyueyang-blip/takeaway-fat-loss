# 外卖扭蛋机 · 今天吃什么

轻量外卖选择工具：扭蛋抽卡推荐菜品 + 记录金额 + 本周总结。

## 运行方式

```bash
cd "/Users/yangmingyue/外卖减脂君"
pip install -r requirements.txt
python app.py
```

浏览器访问：http://127.0.0.1:5000

## 项目结构

- `app.py` - Flask 入口，提供 `/` 与 `/draw` 接口
- `config/foods.py` - 减脂/放纵菜品数据（改这里即可增删改菜品）
- `templates/index.html` - 单页结构
- `static/css/style.css` - 样式
- `static/js/main.js` - 抽卡、弹窗、金额与本周总结逻辑
- `static/img/` - 扭蛋机、扭蛋、打开扭蛋图片

## 功能说明

- **模式**：减脂 / 放纵，切换后影响抽卡菜品库
- **抽卡**：点击「点击抽取」→ 请求结果 → 掉球动画 → 结果弹窗（含彩带）
- **结果**：「就吃这个」→ 打开金额记录；「再抽一次」→ 重新抽卡
- **金额**：按日期累加存 localStorage，同天多次记为总和
- **本周总结**：按自然周（周一～周日）、本周已过天数统计工作日/周末
