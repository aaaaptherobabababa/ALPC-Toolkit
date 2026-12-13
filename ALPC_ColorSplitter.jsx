/*
  ALPC_ColorSplitter v0.1
  ----------------------------------------------------
  \u52A8\u753B\u80F6\u7247\u81EA\u52A8\u5438\u8272\u5206\u5C42\u5DE5\u5177\uFF08\u9002\u7528\u4E8E\u4E8C\u503C\u5316\u8D5B\u7490\u7490\u7D20\u6750\uFF09

  \u529F\u80FD\uFF1A
  1. \u626B\u63CF\u9009\u4E2D\u56FE\u5C42\u5F53\u524D\u5E27\u7684\u6240\u6709\u989C\u8272\uFF0C\u5F39\u51FA\u8272\u677F\u4F9B\u52FE\u9009
  2. \u5BF9\u52FE\u9009\u7684\u989C\u8272\u81EA\u52A8\u751F\u6210\u5206\u5C42\uFF08\u6BCF\u5C42\u53EA\u4FDD\u7559\u8BE5\u989C\u8272\uFF0C\u5176\u4F59\u900F\u660E\uFF09
  3. \u81EA\u52A8\u6309\u989C\u8272\u547D\u540D\u56FE\u5C42\u5E76\u8BBE\u7F6E\u6807\u7B7E\u8272
  4. \u300C\u6574\u7406\u300D\u529F\u80FD\uFF1A\u5BF9\u5DF2\u6709\u5206\u5C42\u56FE\u5C42\u91CD\u65B0\u6309\u989C\u8272\u547D\u540D+\u4E0A\u6807\u7B7E

  \u5B89\u88C5\uFF1A
  \u628A\u672C\u6587\u4EF6\u653E\u5165 AE \u7684 ScriptUI Panels \u6587\u4EF6\u5939\u540E\u91CD\u542F AE\uFF0C
  \u5728\u300C\u7A97\u53E3\u300D\u83DC\u5355\u5E95\u90E8\u5373\u53EF\u627E\u5230 ALPC_ColorSplitter\u3002

  \u4F7F\u7528\uFF1A
  1. \u5728\u5408\u6210\u4E2D\u9009\u4E2D\u80F6\u7247\u56FE\u5C42\uFF08\u786E\u4FDD\u65F6\u95F4\u6307\u793A\u5668\u505C\u5728\u6709\u753B\u9762\u7684\u5E27\u4E0A\uFF09
  2. \u70B9\u51FB\u300C\u626B\u63CF\u989C\u8272\u300D
  3. \u5728\u5F39\u51FA\u7684\u8272\u677F\u4E2D\u52FE\u9009\u9700\u8981\u5206\u5C42\u7684\u989C\u8272
  4. \u70B9\u51FB\u300C\u751F\u6210\u5206\u5C42\u300D
*/

(function ALPC_ColorSplitter(thisObj) {

    var SCRIPT_NAME = "ALPC_ColorSplitter";
    var chosenTemplateEffectIndex = 0;
    var chosenTemplateColorPath = null;
    var chosenTemplateLabel = "";

    // ============ \u5DE5\u5177\u51FD\u6570 ============

    function getActiveComp() {
        var c = app.project ? app.project.activeItem : null;
        if (c && c instanceof CompItem) return c;
        return null;
    }

    function getSelectedAVLayer(comp) {
        if (!comp || comp.selectedLayers.length !== 1) return null;
        var L = comp.selectedLayers[0];
        if (L instanceof AVLayer || L.matchName === "ADBE AV Layer") return L;
        // \u6587\u672C/\u5F62\u72B6\u5C42\u7B49\u4E5F\u53EF\u80FD\u662F AVLayer \u6D3E\u751F\uFF0C\u8FD9\u91CC\u5BBD\u677E\u5904\u7406
        if (L.source) return L;
        return null;
    }

    function toHex(rgb255) {
        function h(n) { var s = n.toString(16).toUpperCase(); return s.length < 2 ? "0" + s : s; }
        return "#" + h(rgb255[0]) + h(rgb255[1]) + h(rgb255[2]);
    }

    // AE 16 \u4E2A\u6807\u7B7E\u8272\u7684\u8FD1\u4F3C RGB\uFF08\u9ED8\u8BA4\u914D\u8272\uFF09
    var LABEL_COLORS = [
        [0, 0, 0],        // 0 None\uFF08\u4E0D\u7528\uFF09
        [177, 27, 27],    // 1 Red
        [243, 235, 22],   // 2 Yellow
        [99, 205, 213],   // 3 Aqua
        [255, 152, 187],  // 4 Pink
        [161, 134, 218],  // 5 Lavender
        [243, 194, 95],   // 6 Peach
        [168, 204, 152],  // 7 Sea Foam
        [56, 113, 200],   // 8 Blue
        [47, 137, 59],    // 9 Green
        [114, 42, 145],   // 10 Purple
        [231, 132, 0],    // 11 Orange
        [139, 80, 48],    // 12 Brown
        [214, 80, 199],   // 13 Fuchsia
        [108, 175, 36],   // 14 Cyan-ish
        [170, 170, 64],   // 15 Sandstone
        [54, 73, 44]      // 16 Dark Green
    ];

    function nearestLabel(rgb255) {
        // \u6309\u8272\u76F8\u5BB6\u65CF\u5206\u914D\u6807\u7B7E\u8272\uFF1A\u540C\u8272\u7CFB\u62FF\u540C\u4E00\u6807\u7B7E
        var r = rgb255[0] / 255, g = rgb255[1] / 255, b = rgb255[2] / 255;
        var max = Math.max(r, g, b), min = Math.min(r, g, b);
        var l = (max + min) / 2, s = 0, h = 0;
        if (max !== min) {
            var d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
            else if (max === g) h = ((b - r) / d + 2) * 60;
            else h = ((r - g) / d + 4) * 60;
        }
        if (l < 0.16) return 16;
        if (s < 0.09) return 15;
        if (h < 15 || h >= 345) return 1;
        if (h < 45) return 11;
        if (h < 70) return 2;
        if (h < 100) return 7;
        if (h < 150) return 9;
        if (h < 190) return 3;
        if (h < 230) return 8;
        if (h < 270) return 5;
        if (h < 300) return 10;
        if (h < 330) return 13;
        return 4;
    }

    // ============ \u989C\u8272\u626B\u63CF ============
    // \u539F\u7406\uFF1A\u5EFA\u4E00\u4E2A\u4E34\u65F6\u6587\u672C\u56FE\u5C42\uFF0C\u7528 sourceText \u8868\u8FBE\u5F0F\u6279\u91CF\u8C03\u7528
    // sampleImage() \u91C7\u6837\u76EE\u6807\u56FE\u5C42\u50CF\u7D20\uFF0C\u628A\u7ED3\u679C\u62FC\u6210\u5B57\u7B26\u4E32\u8BFB\u56DE\u6765\u3002

    function scanColors(comp, targetLayer, step, statusFn, times, offsets) {
        var srcW = targetLayer.source ? targetLayer.source.width : comp.width;
        var srcH = targetLayer.source ? targetLayer.source.height : comp.height;
        if (!times || times.length === 0) times = [comp.time];
        if (!offsets || offsets.length === 0) offsets = [[0.5, 0.5]];

        var NX = Math.max(1, Math.floor(srcW / step));
        var NYtotal = Math.max(1, Math.floor(srcH / step));

        // \u4E34\u65F6\u6539\u540D\uFF0C\u786E\u4FDD\u8868\u8FBE\u5F0F\u80FD\u552F\u4E00\u5F15\u7528
        var oldName = targetLayer.name;
        var TMP_TARGET = "__CCS_TARGET__";
        targetLayer.name = TMP_TARGET;

        var textLayer = null;
        var counts = {};
        var total = 0;

        try {
            textLayer = comp.layers.addText("scan");
            textLayer.guideLayer = true;
            textLayer.enabled = false;
            var docProp = textLayer.property("ADBE Text Properties").property("ADBE Text Document");

            // \u5206\u5757\u626B\u63CF\uFF0C\u6BCF\u5757\u7EA6 8000 \u4E2A\u91C7\u6837\u70B9
            var rowsPerChunk = Math.max(1, Math.floor(8000 / NX));
            var chunkIdx = 0;
            var chunksPerPass = Math.ceil(NYtotal / rowsPerChunk);
            var totalChunks = chunksPerPass * times.length * offsets.length;

            for (var ti = 0; ti < times.length; ti++) {
                for (var oi = 0; oi < offsets.length; oi++) {
                    var y0 = 0;
                    while (y0 < NYtotal) {
                        var y1 = Math.min(NYtotal, y0 + rowsPerChunk);
                        chunkIdx++;
                        if (statusFn) statusFn("\u626B\u63CF\u4E2D " + chunkIdx + "/" + totalChunks + " \u2026");

                        var expr = "";
                        expr += "var L=thisComp.layer(\"" + TMP_TARGET + "\");\n";
                        expr += "var s=\"\";\n";
                        expr += "var scanT=" + times[ti].toFixed(6) + ";\n";
                        expr += "for(var y=" + y0 + ";y<" + y1 + ";y++){\n";
                        expr += "  var py=y*" + step + "+" + (step * offsets[oi][1]) + ";\n";
                        expr += "  for(var x=0;x<" + NX + ";x++){\n";
                        expr += "    var px=x*" + step + "+" + (step * offsets[oi][0]) + ";\n";
                        expr += "    var c=L.sampleImage([px,py],[0.05,0.05],false,scanT);\n";
                        expr += "    s+=Math.round(c[0]*255)+\",\"+Math.round(c[1]*255)+\",\"+Math.round(c[2]*255)+\",\"+Math.round(c[3]*100)+\";\";\n";
                        expr += "  }\n";
                        expr += "}\n";
                        expr += "s;";

                        docProp.expression = expr;
                        var resultStr = docProp.value.text;
                        docProp.expression = "";

                        var entries = resultStr.split(";");
                        for (var i = 0; i < entries.length; i++) {
                            if (entries[i] === "") continue;
                            var parts = entries[i].split(",");
                            if (parts.length < 4) continue;
                            var a = parseInt(parts[3], 10);
                            if (isNaN(a) || a < 50) continue; // \u8DF3\u8FC7\u900F\u660E\u50CF\u7D20
                            var key = parts[0] + "," + parts[1] + "," + parts[2];
                            counts[key] = (counts[key] || 0) + 1;
                            total++;
                        }
                        y0 = y1;
                    }
                }
            }
        } finally {
            if (textLayer) { try { textLayer.remove(); } catch (e) {} }
            try { targetLayer.name = oldName; } catch (e2) {}
        }

        // \u6574\u7406\u4E3A\u6570\u7EC4\u5E76\u6309\u51FA\u73B0\u9891\u7387\u6392\u5E8F
        var arr = [];
        for (var k in counts) {
            if (!counts.hasOwnProperty(k)) continue;
            var p = k.split(",");
            arr.push({
                rgb: [parseInt(p[0], 10), parseInt(p[1], 10), parseInt(p[2], 10)],
                count: counts[k],
                pct: total > 0 ? (counts[k] / total * 100) : 0
            });
        }
        arr.sort(function (a, b) { return b.count - a.count; });

        arr = mergeNearbyColors(arr, 6);

        // \u6700\u591A\u5C55\u793A 96 \u79CD\uFF0C\u9632\u6B62\u6781\u7AEF\u60C5\u51B5\u4E0B\u754C\u9762\u7206\u70B8
        if (arr.length > 96) arr = arr.slice(0, 96);
        return arr;
    }

    function buildScanTimes(comp, layer, modeIndex, frameStep) {
        var fd = comp.frameDuration;
        var times = [];
        if (modeIndex === 0) return [comp.time];

        var start, end;
        if (modeIndex === 1) {
            start = Math.max(layer.inPoint, comp.workAreaStart);
            end = Math.min(layer.outPoint, comp.workAreaStart + comp.workAreaDuration);
        } else {
            start = layer.inPoint;
            end = layer.outPoint;
        }
        end -= fd * 0.5;
        if (end < start) return [comp.time];

        var step = Math.max(1, frameStep || 1);
        for (var t = start; t <= end + fd * 0.1; t += fd * step) {
            times.push(t);
        }
        return times.length ? times : [comp.time];
    }

    function buildScanOffsets(useHighlightPass) {
        if (!useHighlightPass) return [[0.5, 0.5]];
        return [[0.5, 0.5], [0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]];
    }

    function colorDistance(a, b) {
        return Math.sqrt(
            Math.pow(a[0] - b[0], 2) +
            Math.pow(a[1] - b[1], 2) +
            Math.pow(a[2] - b[2], 2)
        );
    }

    function mergeNearbyColors(colors, threshold) {
        var merged = [];
        for (var i = 0; i < colors.length; i++) {
            var col = colors[i];
            var found = null;
            for (var j = 0; j < merged.length; j++) {
                if (colorDistance(col.rgb, merged[j].rgb) <= threshold) {
                    found = merged[j];
                    break;
                }
            }
            if (found) {
                // Keep the dominant sampled RGB as the key color. Averaging nearby colors can create
                // a color that never actually exists in the footage, which makes keying less reliable.
                found.count += col.count;
                found.pct += col.pct;
            } else {
                merged.push({ rgb: [col.rgb[0], col.rgb[1], col.rgb[2]], count: col.count, pct: col.pct });
            }
        }
        merged.sort(function (a, b) { return b.count - a.count; });
        return merged;
    }

    // ============ \u751F\u6210\u5206\u5C42 ============
    // \u6BCF\u4E2A\u989C\u8272\uFF1A\u590D\u5236\u539F\u56FE\u5C42 \u2192 \u590D\u5236\u624B\u52A8\u8BBE\u597D\u7684\u63D2\u4EF6\u6548\u679C\u6A21\u677F \u2192 \u66FF\u6362\u76EE\u6807\u989C\u8272 \u2192 \u547D\u540D+\u6807\u7B7E

    function findColorPropertyDeep(group) {
        if (!group || !group.numProperties) return null;
        for (var i = 1; i <= group.numProperties; i++) {
            var p = group.property(i);
            if (!p) continue;
            try {
                if (p.propertyValueType === PropertyValueType.COLOR) return p;
            } catch (e1) {}
            try {
                var nested = findColorPropertyDeep(p);
                if (nested) return nested;
            } catch (e2) {}
        }
        return null;
    }

    function collectColorProperties(group, prefix, path, out) {
        if (!group || !group.numProperties) return;
        for (var i = 1; i <= group.numProperties; i++) {
            var p = group.property(i);
            if (!p) continue;
            var label = prefix ? (prefix + " > " + p.name) : p.name;
            var nextPath = path.slice(0);
            nextPath.push(i);
            try {
                if (p.propertyValueType === PropertyValueType.COLOR) {
                    out.push({
                        path: nextPath,
                        label: label + "  [" + (p.matchName || "") + "]"
                    });
                }
            } catch (e1) {}
            try {
                collectColorProperties(p, label, nextPath, out);
            } catch (e2) {}
        }
    }

    function getPropertyByPath(root, path) {
        var p = root;
        for (var i = 0; i < path.length; i++) {
            if (!p) return null;
            p = p.property(path[i]);
        }
        return p;
    }

    function getTemplateColorTarget(layer) {
        var fxGroup = layer.property("ADBE Effect Parade");
        if (!fxGroup || fxGroup.numProperties < 1) return null;

        if (chosenTemplateEffectIndex && chosenTemplateColorPath) {
            var chosenFx = fxGroup.property(chosenTemplateEffectIndex);
            if (chosenFx && getPropertyByPath(chosenFx, chosenTemplateColorPath)) {
                return { effectIndex: chosenTemplateEffectIndex, path: chosenTemplateColorPath };
            }
        }

        var candidates = [];
        for (var i = 1; i <= fxGroup.numProperties; i++) {
            var fx = fxGroup.property(i);
            var props = [];
            collectColorProperties(fx, fx.name, [], props);
            for (var j = 0; j < props.length; j++) {
                candidates.push({ effectIndex: i, path: props[j].path, label: fx.name + " / " + props[j].label });
            }
        }
        if (candidates.length === 1) return candidates[0];
        return null;
    }

    function chooseTemplateColorProperty(layer) {
        var fxGroup = layer.property("ADBE Effect Parade");
        if (!fxGroup || fxGroup.numProperties < 1) {
            alert("\u8BF7\u5148\u5728\u8FD9\u4E2A\u80F6\u7247\u5C42\u4E0A\u6DFB\u52A0 OLM ColorKey \u6216 p_colorselection \u6548\u679C\u3002");
            return false;
        }

        var candidates = [];
        var labels = [];
        for (var i = 1; i <= fxGroup.numProperties; i++) {
            var fx = fxGroup.property(i);
            var props = [];
            collectColorProperties(fx, fx.name, [], props);
            for (var j = 0; j < props.length; j++) {
                var label = fx.name + " / " + props[j].label;
                candidates.push({ effectIndex: i, path: props[j].path, label: label });
                labels.push(label);
            }
        }

        if (candidates.length === 0) {
            alert("\u6CA1\u6709\u5728\u8FD9\u4E2A\u56FE\u5C42\u7684\u6548\u679C\u91CC\u627E\u5230\u53EF\u811A\u672C\u63A7\u5236\u7684\u989C\u8272\u53C2\u6570\u3002");
            return false;
        }

        var dlg = new Window("dialog", SCRIPT_NAME + " - \u9009\u62E9\u63D2\u4EF6\u989C\u8272\u53C2\u6570");
        dlg.orientation = "column";
        dlg.alignChildren = ["fill", "top"];
        dlg.add("statictext", undefined, "\u9009\u4E2D\u63D2\u4EF6\u91CC\u771F\u6B63\u7528\u6765\u5438\u8272/\u9009\u8272\u7684\u90A3\u4E2A\u53C2\u6570\uFF1A");
        var list = dlg.add("listbox", undefined, labels);
        list.preferredSize = [560, 180];
        list.selection = 0;
        var btns = dlg.add("group");
        btns.alignment = "right";
        btns.add("button", undefined, "\u786E\u5B9A", { name: "ok" });
        btns.add("button", undefined, "\u53D6\u6D88", { name: "cancel" });
        if (dlg.show() !== 1 || !list.selection) return false;

        var picked = candidates[list.selection.index];
        chosenTemplateEffectIndex = picked.effectIndex;
        chosenTemplateColorPath = picked.path;
        chosenTemplateLabel = picked.label;
        alert("\u5DF2\u8BB0\u4F4F\u6A21\u677F\u53C2\u6570\uFF1A\n" + picked.label);
        return true;
    }

    function findTemplateEffectIndex(layer) {
        var fxGroup = layer.property("ADBE Effect Parade");
        if (!fxGroup || fxGroup.numProperties < 1) return 0;
        for (var i = 1; i <= fxGroup.numProperties; i++) {
            var fx = fxGroup.property(i);
            if (findColorPropertyDeep(fx)) return i;
        }
        return 0;
    }

    function setColorPropertyValue(prop, rgb01) {
        try {
            prop.setValue([rgb01[0], rgb01[1], rgb01[2], 1]);
        } catch (e) {
            prop.setValue([rgb01[0], rgb01[1], rgb01[2]]);
        }
    }

    function trySetColorPropertyValue(prop, rgb01) {
        try {
            setColorPropertyValue(prop, rgb01);
            return true;
        } catch (e) {
            return false;
        }
    }

    function collectColorPropertyRefs(effectRoot) {
        var refs = [];
        var props = [];
        collectColorProperties(effectRoot, effectRoot.name, [], props);
        for (var i = 0; i < props.length; i++) {
            var p = getPropertyByPath(effectRoot, props[i].path);
            if (p) refs.push(p);
        }
        return refs;
    }

    function propNameLower(prop) {
        try { return String(prop.name || "").toLowerCase(); } catch (e) { return ""; }
    }

    function isColorProp(prop) {
        try { return prop.propertyValueType === PropertyValueType.COLOR; } catch (e) { return false; }
    }

    function parseIndexedName(prop, word) {
        var n = propNameLower(prop);
        var re = new RegExp(word + "\\s+(\\d+)\\s*$", "i");
        var m = n.match(re);
        return m ? parseInt(m[1], 10) : 0;
    }

    function trySetCheckbox(prop, value) {
        try { prop.setValue(value ? 1 : 0); return true; } catch (e1) {}
        try { prop.setValue(value ? true : false); return true; } catch (e2) {}
        return false;
    }

    function trySetSetColorValue(prop, value) {
        try { prop.setValue(value); return true; } catch (e) {}
        return false;
    }

    function trySetSetColor16(prop) {
        // p_colorselection may store the dropdown as an option index (3) or as its displayed value (16).
        var ok = false;
        ok = trySetSetColorValue(prop, 3) || ok;
        ok = trySetSetColorValue(prop, 16) || ok;
        return ok;
    }

    function walkProperties(root, fn) {
        if (!root || !root.numProperties) return;
        for (var i = 1; i <= root.numProperties; i++) {
            var p = null;
            try { p = root.property(i); } catch (e1) {}
            if (!p) continue;
            try { fn(p, root); } catch (e2) {}
            try { walkProperties(p, fn); } catch (e3) {}
        }
    }

    function setAllSetColorControlsTo16(effectRoot) {
        setAllSetColorControlsToValue(effectRoot, 3);
        setAllSetColorControlsToValue(effectRoot, 16);
    }

    function setAllSetColorControlsToValue(effectRoot, value) {
        walkProperties(effectRoot, function (p) {
            var n = propNameLower(p).replace(/\s+/g, "");
            if (n.indexOf("setcolor") >= 0) trySetSetColorValue(p, value);
        });
    }

    function setInvertControls(effectRoot, value) {
        walkProperties(effectRoot, function (p) {
            var n = propNameLower(p).replace(/\s+/g, "");
            if (n.indexOf("invert") >= 0) trySetCheckbox(p, value);
        });
    }

    function collectColorSlots(effectRoot) {
        // 优先按 p_colorselection 的 matchName 规律精确取属性（最可靠）。
        // 规律（已通过实测诊断确认）：
        //   PSOFT COLORSELECTION-0G02 = Enable Key Colors G     (G=1..N 组号)
        //   PSOFT COLORSELECTION-0G03 = SetColor (该组的槽数下拉)
        //   PSOFT COLORSELECTION-0G(04+3*(k-1)) = Enable k       (k=1..16 槽号)
        //   PSOFT COLORSELECTION-0G(05+3*(k-1)) = Color k
        //   PSOFT COLORSELECTION-0G(06+3*(k-1)) = Color Range k
        var slots = [];
        var isPColor = false;
        try {
            if (effectRoot && effectRoot.matchName === "PSOFT COLORSELECTION") isPColor = true;
        } catch (eMN) {}

        if (isPColor) {
            for (var g = 1; g <= 4; g++) {
                var enableKey = tryGetByMatch(effectRoot, "PSOFT COLORSELECTION-0" + g + "02");
                var setColorP = tryGetByMatch(effectRoot, "PSOFT COLORSELECTION-0" + g + "03");
                if (!enableKey && !setColorP) continue; // 该组完全不存在
                // p_colorselection 的"未启用"组也保留了 matchName 占位，
                // 必须用 SetColor 当前值是否>0 来判断该组在面板上真的存在。
                var sv = null;
                try { sv = setColorP ? setColorP.value : null; } catch (eVal) {}
                if (!sv || sv <= 0) continue;
                // 不依赖 SetColor 值的映射规则，直接试到 16，colorP 存在就收
                for (var k = 1; k <= 16; k++) {
                    var base = 4 + 3 * (k - 1);
                    var pad = base < 10 ? "0" + base : "" + base;
                    var enableP = tryGetByMatch(effectRoot, "PSOFT COLORSELECTION-0" + g + pad);
                    var colorPad = base + 1 < 10 ? "0" + (base + 1) : "" + (base + 1);
                    var colorP = tryGetByMatch(effectRoot, "PSOFT COLORSELECTION-0" + g + colorPad);
                    if (!colorP) break;
                    slots.push({
                        colorProp: colorP,
                        enableProp: enableP || null,
                        enableKeyProp: enableKey || null,
                        setColorProp: setColorP || null,
                        index: k,
                        group: g
                    });
                }
            }
            if (slots.length > 0) return slots;
        }

        // 回退：用旧的按名字识别的方法（兼容非 p_colorselection 的其他键控插件）
        function inspectGroup(group) {
            if (!group || !group.numProperties) return;
            var setColorProp = null;
            var enableKeyProp = null;
            var enables = {};
            var colors = {};
            var maxIdx = 0;

            for (var i = 1; i <= group.numProperties; i++) {
                var p = null;
                try { p = group.property(i); } catch (e1) {}
                if (!p) continue;
                var n = propNameLower(p);
                var compact = n.replace(/\s+/g, "");
                if (compact.indexOf("setcolor") >= 0) setColorProp = p;
                if (n.indexOf("enable key colors") >= 0) enableKeyProp = p;

                var ei = parseIndexedName(p, "enable");
                if (ei > 0 && n.indexOf("key") < 0) enables[ei] = p;

                if (isColorProp(p)) {
                    var ci = parseIndexedName(p, "color");
                    if (ci > 0) {
                        colors[ci] = p;
                        if (ci > maxIdx) maxIdx = ci;
                    }
                }
            }

            for (var idx = 1; idx <= maxIdx; idx++) {
                if (colors[idx]) {
                    slots.push({
                        colorProp: colors[idx],
                        enableProp: enables[idx] || null,
                        enableKeyProp: enableKeyProp,
                        setColorProp: setColorProp,
                        index: idx
                    });
                }
            }
        }

        function walkGroups(group) {
            inspectGroup(group);
            if (!group || !group.numProperties) return;
            for (var i = 1; i <= group.numProperties; i++) {
                var p = null;
                try { p = group.property(i); } catch (e1) {}
                if (p && p.numProperties) walkGroups(p);
            }
        }

        walkGroups(effectRoot);
        return slots;
    }

    function tryGetByMatch(root, mn) {
        try {
            var p = root.property(mn);
            if (p) return p;
        } catch (e) {}
        return null;
    }

    function enableColorSlot(slot) {
        if (slot.enableKeyProp) trySetCheckbox(slot.enableKeyProp, true);
        if (slot.enableProp) trySetCheckbox(slot.enableProp, true);
    }

    function writeRestColorsToSlots(slots, restColors) {
        // 第一步：把所有涉及到的组的"Enable Key Colors"总开关先统一打开。
        // p_colorselection 在组总开关关闭时，该组的 Color 属性可能不可写，
        // 所以必须在写入任何颜色之前先把所有要用的组打开。
        var groupKeyEnabled = {};
        for (var s = 0; s < slots.length; s++) {
            var gk = slots[s].group || 0;
            if (!groupKeyEnabled[gk] && slots[s].enableKeyProp) {
                trySetCheckbox(slots[s].enableKeyProp, true);
                groupKeyEnabled[gk] = true;
            }
        }

        // 第二步：逐槽启用 + 写颜色
        var written = 0;
        var firstFailAt = -1;
        for (var i = 0; i < slots.length && written < restColors.length; i++) {
            // 先开该槽的 Enable N（组总开关上面已开）
            if (slots[i].enableProp) trySetCheckbox(slots[i].enableProp, true);
            var rgb = restColors[written].rgb;
            var ok = trySetColorPropertyValue(slots[i].colorProp, [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255]);
            if (ok) {
                if (slots[i].enableProp) trySetCheckbox(slots[i].enableProp, true);
                written++;
            } else if (firstFailAt < 0) {
                firstFailAt = i;
            }
        }
        writeRestColorsToSlots.lastFirstFail = firstFailAt;
        return written;
    }

    function setRestColorProperties(fx, restColors) {
        // 「其余色」层语义：保留这些颜色、抹掉其它 = invert OFF
        setInvertControls(fx, false);

        var isPColor = false;
        try { isPColor = (fx.matchName === "PSOFT COLORSELECTION"); } catch (eMN) {}

        var setColorReports = [];
        if (isPColor) {
            // 找出真实存在的 Key Colors 组（SetColor 当前值 > 0）
            var realGroups = [];
            for (var g = 1; g <= 4; g++) {
                var sp = tryGetByMatch(fx, "PSOFT COLORSELECTION-0" + g + "03");
                if (!sp) continue;
                var cur = null;
                try { cur = sp.value; } catch (eV) {}
                if (cur && cur > 0) realGroups.push({ g: g, prop: sp, before: cur });
            }

            // 对每个真实组：实测哪个 SetColor 值能开出最多可写槽位。
            // 方法：依次尝试候选值，每次写一个测试色到该值"应当"对应的最高槽位，
            // 用 colorP.value 是否被改动来判定该槽是否真的可写。
            var candidates = [16, 12, 8, 4, 3, 2, 1];
            for (var ri = 0; ri < realGroups.length; ri++) {
                var rg = realGroups[ri];
                var bestVal = rg.before;
                var bestSlots = countWritableSlotsForGroup(fx, rg.g, bestVal);
                for (var ci = 0; ci < candidates.length; ci++) {
                    var v = candidates[ci];
                    try { rg.prop.setValue(v); } catch (eSV) { continue; }
                    var n = countWritableSlotsForGroup(fx, rg.g, v);
                    if (n > bestSlots) { bestSlots = n; bestVal = v; }
                }
                try { rg.prop.setValue(bestVal); } catch (eFinal) {}
                setColorReports.push("G" + rg.g + ": SetColor=" + bestVal + " (" + bestSlots + "\u69FD\u53EF\u5199)");
            }
        } else {
            setAllSetColorControlsToValue(fx, 4);
            setAllSetColorControlsToValue(fx, 16);
        }

        // 收槽并写入
        var slots = collectColorSlots(fx);
        if (slots.length < 1) {
            throw new Error("\u6A21\u677F\u6548\u679C\u91CC\u6CA1\u6709\u627E\u5230\u53EF\u5199\u5165\u7684\u53D6\u8272\u680F\u3002");
        }

        var written = writeRestColorsToSlots(slots, restColors);
        if (written < restColors.length) {
            // 统计每组实际收到的槽数
            var perGroup = {};
            for (var si = 0; si < slots.length; si++) {
                var gg = slots[si].group || 0;
                perGroup[gg] = (perGroup[gg] || 0) + 1;
            }
            var gSlotInfo = [];
            for (var gk in perGroup) {
                if (perGroup.hasOwnProperty(gk)) gSlotInfo.push("G" + gk + "=" + perGroup[gk]);
            }
            var ff = writeRestColorsToSlots.lastFirstFail;
            var ffInfo = (ff >= 0) ? ("\u9996\u8D25\uFF1A\u7B2C" + (ff + 1) + "\u4E2A(G" + (slots[ff].group || "?") + ")") : "";
            var diag = setColorReports.length ? "\n[\u63A2\u6D4B] " + setColorReports.join("; ") : "";
            diag += "\n[\u5206\u5E03] " + gSlotInfo.join(", ") + " \u00B7 " + ffInfo;
            throw new Error("\u300C\u5176\u4F59\u8272\u300D\u6709 " + restColors.length +
                " \u79CD\uFF0C\u4F46\u53EA\u5199\u5165\u4E86 " + written + " \u4E2A\u3002" + diag);
        }
    }

    // 测某个 Key Colors 组在当前 SetColor 值下，到底有多少槽真的可写
    // 方法：从 k=1 起逐个试写颜色，写入后立刻读回比较，能写就计数 +1
    function countWritableSlotsForGroup(fx, g, claimedMax) {
        var enableKey = tryGetByMatch(fx, "PSOFT COLORSELECTION-0" + g + "02");
        if (enableKey) trySetCheckbox(enableKey, true);
        var max = (claimedMax && claimedMax > 0) ? Math.min(claimedMax, 16) : 16;
        // claimedMax 可能就是"显示值"(8/16)或索引(2/4)，宽松点都试到 16
        if (max < 16) max = 16;
        var count = 0;
        for (var k = 1; k <= max; k++) {
            var base = 4 + 3 * (k - 1);
            var pad = base < 10 ? "0" + base : "" + base;
            var enableP = tryGetByMatch(fx, "PSOFT COLORSELECTION-0" + g + pad);
            var colorPad = base + 1 < 10 ? "0" + (base + 1) : "" + (base + 1);
            var colorP = tryGetByMatch(fx, "PSOFT COLORSELECTION-0" + g + colorPad);
            if (!colorP) break;
            if (enableP) trySetCheckbox(enableP, true);
            // 试写一个标记色 (0.5, 0.5, 0.5)
            var before = null, after = null;
            try { before = colorP.value; } catch (eB) {}
            var ok = false;
            try { colorP.setValue([0.5, 0.5, 0.5, 1]); ok = true; } catch (eS) {}
            if (!ok) try { colorP.setValue([0.5, 0.5, 0.5]); ok = true; } catch (eS2) {}
            if (ok) {
                try { after = colorP.value; } catch (eA) {}
                if (after && Math.abs(after[0] - 0.5) < 0.01) count++;
                // 还原到原值
                try { if (before) colorP.setValue(before); } catch (eR) {}
            }
        }
        return count;
    }

    function keepOnlyTemplateEffect(layer, templateIndex) {
        var fxGroup = layer.property("ADBE Effect Parade");
        var idx = templateIndex;
        for (var i = fxGroup.numProperties; i >= 1; i--) {
            if (i === idx) continue;
            fxGroup.property(i).remove();
            if (i < idx) idx--;
        }
        return fxGroup.property(idx);
    }

    function generateLayers(comp, srcLayer, colorList, tolPct) {
        var templateTarget = getTemplateColorTarget(srcLayer);
        if (!templateTarget) {
            throw new Error("\u8BF7\u5148\u5728\u80F6\u7247\u5C42\u4E0A\u6DFB\u52A0 OLM ColorKey \u6216 p_colorselection\uFF0C\u7136\u540E\u70B9\u300C\u9009\u62E9\u63D2\u4EF6\u989C\u8272\u53C2\u6570\u300D\u6307\u5B9A\u54EA\u4E2A\u53C2\u6570\u8981\u88AB\u81EA\u52A8\u6539\u8272\u3002");
        }

        app.beginUndoGroup(SCRIPT_NAME + " \u751F\u6210\u5206\u5C42");
        try {
            var made = 0;
            var createdLayers = [];
            var splitColors = [];
            var restColors = [];
            for (var ci = 0; ci < colorList.length; ci++) {
                if (colorList[ci].rest) restColors.push(colorList[ci]);
                else splitColors.push(colorList[ci]);
            }

            if (restColors.length > 0) {
                var restLayer = srcLayer.duplicate();
                restLayer.name = "\u5176\u4F59\u8272";
                restLayer.label = (restColors[0].label !== undefined && restColors[0].label >= 0) ? restColors[0].label : 15;
                try {
                    var restFx = keepOnlyTemplateEffect(restLayer, templateTarget.effectIndex);
                    try { restFx.enabled = true; } catch (restEnableErr) {}
                    setRestColorProperties(restFx, restColors);
                    made++;
                } catch (restErr) {
                    try { restLayer.remove(); } catch (restRemoveErr) {}
                    throw restErr;
                }
            }

            for (var i = splitColors.length - 1; i >= 0; i--) {
                var col = splitColors[i];
                var dup = srcLayer.duplicate();
                var seq = "C" + (splitColors.length - i < 10 ? "0" : "") + (splitColors.length - i);
                dup.name = seq + "_" + (col.name ? col.name : toHex(col.rgb));
                dup.label = (col.label !== undefined && col.label >= 0) ? col.label : nearestLabel(col.rgb);
                try {
                    var fx = keepOnlyTemplateEffect(dup, templateTarget.effectIndex);
                    try { fx.enabled = true; } catch (enableErr) {}
                    var colorProp = getPropertyByPath(fx, templateTarget.path);
                    if (!colorProp) colorProp = findColorPropertyDeep(fx);
                    if (!colorProp) throw new Error("\u6A21\u677F\u6548\u679C\u91CC\u6CA1\u6709\u627E\u5230\u53EF\u66FF\u6362\u7684\u989C\u8272\u53C2\u6570\u3002");
                    setColorPropertyValue(colorProp, [col.rgb[0] / 255, col.rgb[1] / 255, col.rgb[2] / 255]);
                    made++;
                    createdLayers.push({ layer: dup, group: col.group ? col.group : "" });
                } catch (layerErr) {
                    try { dup.remove(); } catch (removeErr) {}
                    throw layerErr;
                }
            }
            srcLayer.enabled = false;
            // \u6309\u5206\u7EC4\u9884\u5408\u6210
            var groups = {};
            for (var gi = 0; gi < createdLayers.length; gi++) {
                var entry = createdLayers[gi];
                if (!entry.group) continue;
                if (!groups[entry.group]) groups[entry.group] = [];
                groups[entry.group].push(entry.layer);
            }
            for (var gname in groups) {
                if (!groups.hasOwnProperty(gname)) continue;
                var refs = groups[gname];
                if (refs.length < 1) continue;
                var indices = [];
                for (var ri = 0; ri < refs.length; ri++) indices.push(refs[ri].index);
                try {
                    comp.layers.precompose(indices, "G_" + gname, true);
                } catch (preErr) {
                    alert("\u5206\u7EC4\u300C" + gname + "\u300D\u9884\u5408\u6210\u5931\u8D25\uFF1A" + preErr.toString());
                }
            }
            return made;
        } finally {
            app.endUndoGroup();
        }
    }
    // ============ \u6574\u7406\u5DF2\u6709\u56FE\u5C42 ============

    function organizeSelected(comp) {
        var layers = comp.selectedLayers;
        if (layers.length === 0) {
            alert("\u8BF7\u5148\u9009\u4E2D\u9700\u8981\u6574\u7406\u7684\u56FE\u5C42\u3002");
            return;
        }
        app.beginUndoGroup(SCRIPT_NAME + " \u6574\u7406\u56FE\u5C42");
        try {
            var done = 0;
            for (var i = 0; i < layers.length; i++) {
                var L = layers[i];
                var fxGroup = L.property("ADBE Effect Parade");
                if (!fxGroup) continue;
                var keyFx = null;
                var colorProp = null;
                for (var j = 1; j <= fxGroup.numProperties; j++) {
                    keyFx = fxGroup.property(j);
                    colorProp = findColorPropertyDeep(keyFx);
                    if (colorProp) break;
                }
                if (!colorProp) continue;
                var v = colorProp.value;
                var rgb255 = [Math.round(v[0] * 255), Math.round(v[1] * 255), Math.round(v[2] * 255)];
                L.name = "C" + (i + 1 < 10 ? "0" : "") + (i + 1) + "_" + toHex(rgb255);
                L.label = nearestLabel(rgb255);
                done++;
            }
            alert("\u6574\u7406\u5B8C\u6210\uFF1A" + done + " \u4E2A\u56FE\u5C42\u5DF2\u91CD\u547D\u540D\u5E76\u8BBE\u7F6E\u6807\u7B7E\u8272\u3002\n\uFF08\u53EA\u5904\u7406\u5E26\u6709\u989C\u8272\u53C2\u6570\u6548\u679C\u7684\u56FE\u5C42\uFF09");
        } finally {
            app.endUndoGroup();
        }
    }

    // ============ \u8272\u677F\u52FE\u9009\u5BF9\u8BDD\u6846 ============

    function showPaletteDialog(colors) {
        var dlg = new Window("dialog", SCRIPT_NAME + " \u2014 \u9009\u62E9\u8981\u5206\u5C42\u7684\u989C\u8272");
        dlg.orientation = "column";
        dlg.alignChildren = ["fill", "top"];

        dlg.add("statictext", undefined, "\u5171\u53D1\u73B0 " + colors.length + " \u79CD\u989C\u8272\uFF08\u6309\u5360\u6BD4\u6392\u5E8F\uFF09\u3002\u52FE\u9009\u9700\u8981\u62C6\u51FA\u7684\u989C\u8272\uFF1A");

        var colsPerRow = 12; // \u6BCF\u5217\u6700\u591A 12 \u884C
        var numCols = Math.ceil(colors.length / colsPerRow);
        var colGroup = dlg.add("group");
        colGroup.orientation = "row";
        colGroup.alignChildren = ["left", "top"];

        var checks = [];
        for (var c = 0; c < numCols; c++) {
            var colPanel = colGroup.add("group");
            colPanel.orientation = "column";
            colPanel.alignChildren = ["left", "top"];
            for (var r = 0; r < colsPerRow; r++) {
                var idx = c * colsPerRow + r;
                if (idx >= colors.length) break;
                (function (colorItem) {
                    var row = colPanel.add("group");
                    row.orientation = "row";
                    row.alignChildren = ["left", "center"];

                    var sw = row.add("customview", undefined);
                    sw.size = [26, 16];
                    var rgb01 = [colorItem.rgb[0] / 255, colorItem.rgb[1] / 255, colorItem.rgb[2] / 255, 1];
                    sw.onDraw = function () {
                        var gx = this.graphics;
                        gx.rectPath(0, 0, this.size[0], this.size[1]);
                        gx.fillPath(gx.newBrush(gx.BrushType.SOLID_COLOR, rgb01));
                    };

                    var prefix = colorItem.rest ? "[\u5176\u4F59\u8272] " : (colorItem.group ? "[" + colorItem.group + "] " : "");
                    var label = prefix + (colorItem.name ? colorItem.name + "  " : "") + toHex(colorItem.rgb) + "  " + colorItem.pct.toFixed(1) + "%";
                    var cb = row.add("checkbox", undefined, label);
                    cb.value = ((colorItem.group || colorItem.rest) ? true : ((colorItem.imported === true) ? true : (colorItem.pct >= 0.1))); // \u5206\u7EC4/\u5176\u4F59\u8272\u5FC5\u51FA\uFF1B\u6781\u5C0F\u5360\u6BD4\u9ED8\u8BA4\u4E0D\u52FE\uFF08\u53EF\u80FD\u662F\u6742\u8272\uFF09
                    if (colorItem.group || colorItem.rest) cb.enabled = false;
                    checks.push({ cb: cb, color: colorItem });
                })(colors[idx]);
            }
        }

        var selGroup = dlg.add("group");
        var btnAll = selGroup.add("button", undefined, "\u5168\u9009");
        var btnNone = selGroup.add("button", undefined, "\u5168\u4E0D\u9009");
        btnAll.onClick = function () { for (var i = 0; i < checks.length; i++) checks[i].cb.value = true; };
        btnNone.onClick = function () { for (var i = 0; i < checks.length; i++) if (!checks[i].color.group && !checks[i].color.rest) checks[i].cb.value = false; };

        var tolGroup = dlg.add("group");
        tolGroup.add("statictext", undefined, "\u989C\u8272\u5BB9\u5DEE(%)\uFF1A");
        var tolSlider = tolGroup.add("slider", undefined, 0.5, 0, 20);
        tolSlider.preferredSize.width = 180;
        var tolText = tolGroup.add("statictext", undefined, "0.5");
        tolText.preferredSize.width = 36;
        tolSlider.onChanging = function () { tolText.text = tolSlider.value.toFixed(1); };

        dlg.add("statictext", undefined, "\u63D0\u793A\uFF1A\u4E8C\u503C\u5316\u80F6\u7247\u5BB9\u5DEE\u4FDD\u6301\u4F4E\u503C\u5373\u53EF\uFF1B[\u5176\u4F59\u8272]\u4F1A\u5199\u5165\u540C\u4E00\u56FE\u5C42\u7684\u591A\u4E2A\u53D6\u8272\u680F\u3002");

        var btnGroup = dlg.add("group");
        btnGroup.alignment = "right";
        var okBtn = btnGroup.add("button", undefined, "\u751F\u6210\u5206\u5C42", { name: "ok" });
        var cancelBtn = btnGroup.add("button", undefined, "\u53D6\u6D88", { name: "cancel" });

        var result = null;
        okBtn.onClick = function () {
            var picked = [];
            for (var i = 0; i < checks.length; i++) {
                if (checks[i].cb.value) picked.push(checks[i].color);
            }
            if (picked.length === 0) { alert("\u81F3\u5C11\u52FE\u9009\u4E00\u79CD\u989C\u8272\u3002"); return; }
            result = { colors: picked, tol: tolSlider.value };
            dlg.close();
        };
        cancelBtn.onClick = function () { dlg.close(); };

        dlg.show();
        return result;
    }

    // ============ \u5BFC\u5165\u7F51\u9875\u8272\u677F ============
    // \u8BFB\u53D6 ALPC_CelPalette.html \u5BFC\u51FA\u7684 .txt \u6587\u4EF6\uFF08\u517C\u5BB9 v1/v2/v3\uFF09
    // v3 \u5728\u672B\u5C3E\u589E\u52A0 role=rest\uFF0C\u7528\u4E8E\u628A\u672A\u52FE\u9009\u989C\u8272\u5408\u5E76\u5230\u300C\u5176\u4F59\u8272\u300D\u56FE\u5C42\u3002

    function importPaletteColors() {
        var f = File.openDialog("\u9009\u62E9 cel_palette .txt \u8272\u677F\u6587\u4EF6");
        if (!f) return null;
        if (!f.open("r")) { alert("\u65E0\u6CD5\u6253\u5F00\u6587\u4EF6\uFF1A" + f.fsName); return null; }
        var txt = f.read();
        f.close();
        var colors = [];
        var lines = txt.split(/[\r\n]+/);
        var re = /#([0-9A-Fa-f]{6})(?:[\s,;]+([\d.]+))?(?:[\s,;]+(.+))?/;
        function trimS(s) { return s ? s.replace(/^\s+|\s+$/g, "") : ""; }
        for (var i = 0; i < lines.length; i++) {
            var line = lines[i];
            if (line.indexOf("CCSPALETTE") === 0) continue;
            var hex = null, pct = 0, cname = "", cgroup = "", clabel = -1, crole = "";
            if (line.indexOf("|") >= 0) {
                // v2: #RRGGBB|pct|name|group|label
                // v3: #RRGGBB|pct|name|group|label|role(rest)
                var parts = line.split("|");
                var hm = parts[0].match(/#?([0-9A-Fa-f]{6})/);
                if (!hm) continue;
                hex = hm[1];
                pct = parts.length > 1 ? parseFloat(parts[1]) || 0 : 0;
                cname = parts.length > 2 ? trimS(parts[2]) : "";
                cgroup = parts.length > 3 ? trimS(parts[3]) : "";
                if (parts.length > 4) {
                    var lv = parseInt(trimS(parts[4]), 10);
                    if (!isNaN(lv) && lv >= 0 && lv <= 16) clabel = lv;
                }
                crole = parts.length > 5 ? trimS(parts[5]).toLowerCase() : "";
            } else {
                var m = line.match(re);
                if (!m) continue;
                hex = m[1];
                pct = m[2] ? parseFloat(m[2]) : 0;
                cname = trimS(m[3]);
            }
            colors.push({
                rgb: [parseInt(hex.substr(0, 2), 16), parseInt(hex.substr(2, 2), 16), parseInt(hex.substr(4, 2), 16)],
                count: 0,
                pct: pct,
                name: cname,
                group: cgroup,
                label: clabel,
                rest: crole === "rest",
                imported: true
            });
        }
        if (colors.length === 0) { alert("\u6587\u4EF6\u91CC\u6CA1\u6709\u8BFB\u5230\u4EFB\u4F55\u989C\u8272\u3002\u8BF7\u786E\u8BA4\u662F ALPC_CelPalette \u7F51\u9875\u5BFC\u51FA\u7684\u8272\u677F\u6587\u4EF6\u3002"); return null; }
        return colors;
    }

    // ============ \u4E3B\u9762\u677F UI ============

    function buildUI(thisObj) {
        var win = (thisObj instanceof Panel)
            ? thisObj
            : new Window("palette", SCRIPT_NAME, undefined, { resizeable: true });

        win.orientation = "column";
        win.alignChildren = ["fill", "top"];
        win.spacing = 8;
        win.margins = 12;

        var p1 = win.add("panel", undefined, "\u2460 \u81EA\u52A8\u5438\u8272\u5206\u5C42");
        p1.orientation = "column";
        p1.alignChildren = ["fill", "top"];
        p1.margins = 12;

        p1.add("statictext", undefined, "\u7528\u6CD5\uFF1A\u80F6\u7247\u5148\u7528 ALPC_CelPalette \u7F51\u9875\u5BFC\u51FA\u8272\u677F \u2192 \u9009\u4E2D\u80F6\u7247\u56FE\u5C42\uFF08\u5C42\u4E0A\u653E\u597D OLM/p_colorselection \u6A21\u677F\uFF09 \u2192 \u5BFC\u5165\u8272\u677F\u3002");
        var chooseTemplateBtn = p1.add("button", undefined, "\u9009\u62E9\u63D2\u4EF6\u989C\u8272\u53C2\u6570");

        var importBtn = p1.add("button", undefined, "\u5BFC\u5165\u7F51\u9875\u8272\u677F \u2192 \u9009\u62E9 \u2192 \u5206\u5C42");
        var status = p1.add("statictext", undefined, "\u5C31\u7EEA");

        var p2 = win.add("panel", undefined, "\u2461 \u6574\u7406\u56FE\u5C42");
        p2.orientation = "column";
        p2.alignChildren = ["fill", "top"];
        p2.margins = 12;
        p2.add("statictext", undefined, "\u9009\u4E2D\u82E5\u5E72\u5206\u5C42\u56FE\u5C42\u540E\u70B9\u51FB\uFF0C\u6309\u62BD\u53D6\u8272\u91CD\u65B0\u547D\u540D+\u4E0A\u6807\u7B7E\u3002");
        var orgBtn = p2.add("button", undefined, "\u91CD\u547D\u540D + \u6807\u7B7E\u8272");

        chooseTemplateBtn.onClick = function () {
            var comp = getActiveComp();
            if (!comp) { alert("\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A\u5408\u6210\u3002"); return; }
            var L = getSelectedAVLayer(comp);
            if (!L) { alert("\u8BF7\u5728\u5408\u6210\u4E2D\u9009\u4E2D\uFF08\u4E14\u53EA\u9009\u4E2D\uFF09\u4E00\u4E2A\u80F6\u7247\u56FE\u5C42\u3002"); return; }
            if (chooseTemplateColorProperty(L)) {
                status.text = "\u6A21\u677F\uFF1A" + chosenTemplateLabel;
                win.update && win.update();
            }
        };


        importBtn.onClick = function () {
            var comp = getActiveComp();
            if (!comp) { alert("\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A\u5408\u6210\u3002"); return; }
            var L = getSelectedAVLayer(comp);
            if (!L) { alert("\u8BF7\u5728\u5408\u6210\u4E2D\u9009\u4E2D\uFF08\u4E14\u53EA\u9009\u4E2D\uFF09\u4E00\u4E2A\u80F6\u7247\u56FE\u5C42\u3002"); return; }
            var colors = importPaletteColors();
            if (!colors) { status.text = "\u5DF2\u53D6\u6D88"; return; }
            status.text = "\u5DF2\u5BFC\u5165 " + colors.length + " \u79CD\u989C\u8272";
            win.update && win.update();
            var picked = showPaletteDialog(colors);
            if (!picked) { status.text = "\u5DF2\u53D6\u6D88"; return; }
            try {
                var n = generateLayers(comp, L, picked.colors, picked.tol);
                status.text = "\u5B8C\u6210\uFF1A\u751F\u6210 " + n + " \u4E2A\u5206\u5C42";
                alert("\u5B8C\u6210\uFF01\u751F\u6210\u4E86 " + n + " \u4E2A\u989C\u8272\u5206\u5C42\u3002\n\u539F\u56FE\u5C42\u5DF2\u6682\u65F6\u9690\u85CF\uFF08\u53EF\u968F\u65F6\u6253\u5F00\u5BF9\u6BD4\uFF09\u3002");
            } catch (err2) {
                status.text = "\u51FA\u9519";
                alert("\u751F\u6210\u5931\u8D25\uFF1A" + err2.toString());
            }
        };

        orgBtn.onClick = function () {
            var comp = getActiveComp();
            if (!comp) { alert("\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A\u5408\u6210\u3002"); return; }
            organizeSelected(comp);
        };

        win.layout.layout(true);
        win.onResizing = win.onResize = function () { this.layout.resize(); };
        return win;
    }

    var ui = buildUI(thisObj);
    if (ui instanceof Window) {
        ui.center();
        ui.show();
    }

})(this);
