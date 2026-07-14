import re

with open('game.html', 'r', encoding='utf-8') as f:
    content = f.read()

# 修正1: 行11948 - 三項演算子
content = re.sub(
    r"toggle\.innerHTML = isHidden \? '笨・ : 'ｧｪ';",
    "toggle.innerHTML = isHidden ? '笨' : 'ｧｪ';",
    content,
    count=1
)

# 修正2: 行12236-12239 - messages配列のシングルクォート
content = re.sub(
    r"'繧医￥繧・▲縺ｦ縺ｾ縺吶・・・,",
    "'繧医￥繧・▲縺ｦ縺ｾ縺吶・',",
    content,
    count=1
)
content = re.sub(
    r"'鄙呈・繧定ご縺ｦ縺ｦ縺ｾ縺呻ｼ・,",
    "'鄙呈・繧定ご縺ｦ縺ｦ縺ｾ縺呻ｼ',",
    content,
    count=1
)
content = re.sub(
    r"'蠢懈抄縺励※縺ｾ縺呻ｼ・,",
    "'蠢懈抄縺励※縺ｾ縺呻ｼ',",
    content,
    count=1
)
content = re.sub(
    r"'蟆代＠縺壹▲縺ｦ騾ｲ繧薙〒繧具ｼ・",
    "'蟆代＠縺壹▲縺ｦ騾ｲ繧薙〒繧具ｼ'",
    content,
    count=1
)

# 修正3: 行12299 - levelNames配列
content = re.sub(
    r"\['霆｢逕溯・, '鄙呈・蛹・, '螳牙ｮ壽悄', '譛驕ｩ蛹・\]",
    "['霆｢逕溯・', '鄙呈・蛹・', '螳牙ｮ壽悄', '譛驕ｩ蛹・']",
    content,
    count=1
)

# 修正4: 行12339 - report-exercise
content = re.sub(
    r"document\.getElementById\('report-exercise'\)\.textContent = exerciseMinutes \+ '蛻・;",
    "document.getElementById('report-exercise').textContent = exerciseMinutes + '蛻';",
    content,
    count=1
)

# 修正5: 行12516 - summary-time
content = re.sub(
    r"document\.getElementById\('summary-time'\)\.textContent = time \+ '蛻・;",
    "document.getElementById('summary-time').textContent = time + '蛻';",
    content,
    count=1
)

# 修正6: 行12744-12747 - mealLabels
content = re.sub(
    r"breakfast: '譛晞｣・,",
    "breakfast: '譛晞｣・',",
    content,
    count=1
)
content = re.sub(
    r"lunch: '譏ｼ鬟・,",
    "lunch: '譏ｼ鬟・',",
    content,
    count=1
)
content = re.sub(
    r"dinner: '螟暮｣・,",
    "dinner: '螟暮｣・',",
    content,
    count=1
)
content = re.sub(
    r"snack: '髢馴｣・",
    "snack: '髢馴｣・'",
    content,
    count=1
)

# 修正7: 行12751-12755 - foodLabels
content = re.sub(
    r"staples: \{ rice: '縺斐・繧・, bread: '繝､繝ｳ'",
    "staples: { rice: '縺斐・繧・', bread: '繝､繝ｳ'",
    content,
    count=1
)
content = re.sub(
    r"protein: \{ meat: '閧・, fish: '鬲・, egg: '蜊ｵ'",
    "protein: { meat: '閧・', fish: '鬲・', egg: '蜊ｵ'",
    content,
    count=1
)

# 修正8: 行13072-13076 - balanceLabel
content = re.sub(
    r"let balanceLabel = '繝・・繧ｿ縺ｪ縺・;",
    "let balanceLabel = '繝・・繧ｿ縺ｪ縺・';",
    content,
    count=1
)
content = re.sub(
    r"balanceLabel = '縺吶＄縺くいい・ｼÅ沁・;",
    "balanceLabel = '縺吶＄縺くいい・ｼÅ沁・';",
    content,
    count=1
)
content = re.sub(
    r"balanceLabel = '縺・＞諢溘§総';",
    "balanceLabel = '縺・＞諢溘§総';",
    content,
    count=1
)
content = re.sub(
    r"balanceLabel = '縺ｾ縺ゅ∪縺を沽・;",
    "balanceLabel = '縺ｾ縺ゅ∪縺を沽・';",
    content,
    count=1
)
content = re.sub(
    r"balanceLabel = '謾ｹ蝟・ｸｭ潮';",
    "balanceLabel = '謾ｹ蝟・ｸｭ潮';",
    content,
    count=1
)

# 修正9: 行13138, 13140 - greeting
content = re.sub(
    r"greeting = '縺薙ｓ縺ｫ縺｡縺ｯ・∝壕蠕後ｂ鬆大ｼｵ繧翫∪縺励ｧ縺・;",
    "greeting = '縺薙ｓ縺ｫ縺｡縺ｯ・∝壕蠕後ｂ鬆大ｼｵ繧翫∪縺励ｧ縺・';",
    content,
    count=1
)
content = re.sub(
    r"greeting = '縺薙ｓ縺ｰ繧薙・・∽ｻ頑律縺ｮ邱繧√￥縺くｌ縺・;",
    "greeting = '縺薙ｓ縺ｰ繧薙・・∽ｻ頑律縺ｮ邱繧√￥縺くｒ縺・';",
    content,
    count=1
)

with open('game.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("修正完了")
