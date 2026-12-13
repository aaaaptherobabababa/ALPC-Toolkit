// ALPC_Diagnose.jsx \u2014 \u4E34\u65F6\u8BCA\u65AD\u811A\u672C
// \u7528\u6CD5\uFF1A\u5728 AE \u91CC\u9009\u4E2D\u4F60\u7684\u80F6\u7247\u56FE\u5C42\uFF08\u4E14\u65F6\u95F4\u7EBF\u505C\u5728\u6709\u6548\u5E27\uFF09\uFF0C
//      \u7136\u540E\u83DC\u5355 File > Scripts > Run Script File \u9009\u62E9\u8FD9\u4E2A\u6587\u4EF6\u3002
//      \u5B83\u4F1A\u5F39\u4E00\u4E2A\u957F\u5BF9\u8BDD\u6846\u5217\u51FA\u4F60\u90A3\u4E2A p_colorselection \u6548\u679C\u4E0B\u9762\u6240\u6709\u5C5E\u6027\u7684\u540D\u5B57\u3002

(function () {
    var comp = app.project.activeItem;
    if (!comp || !(comp instanceof CompItem)) { alert("\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A\u5408\u6210"); return; }
    if (comp.selectedLayers.length !== 1) { alert("\u8BF7\u53EA\u9009\u4E2D\u4E00\u4E2A\u56FE\u5C42"); return; }
    var L = comp.selectedLayers[0];
    var fxRoot = L.property("ADBE Effect Parade");
    if (!fxRoot || fxRoot.numProperties < 1) { alert("\u8BE5\u56FE\u5C42\u6CA1\u6709\u6548\u679C"); return; }

    var out = [];
    out.push("\u56FE\u5C42\uFF1A" + L.name);
    out.push("\u6548\u679C\u6570\u91CF\uFF1A" + fxRoot.numProperties);
    out.push("");

    function dump(group, indent) {
        if (!group || !group.numProperties) return;
        for (var i = 1; i <= group.numProperties; i++) {
            var p = null;
            try { p = group.property(i); } catch (e) {}
            if (!p) continue;
            var line = indent + "[" + i + "] " + p.name;
            try { line += "  | matchName=" + p.matchName; } catch (e2) {}
            try { line += "  | type=" + p.propertyValueType; } catch (e3) {}
            try {
                if (p.propertyValueType === PropertyValueType.OneD ||
                    p.propertyValueType === PropertyValueType.TwoD ||
                    p.propertyValueType === PropertyValueType.ThreeD_SPATIAL ||
                    p.propertyValueType === PropertyValueType.ThreeD) {
                    line += "  | value=" + p.value;
                }
            } catch (e4) {}
            out.push(line);
            try { if (p.numProperties) dump(p, indent + "  "); } catch (e5) {}
        }
    }

    for (var k = 1; k <= fxRoot.numProperties; k++) {
        var fx = fxRoot.property(k);
        out.push("==================");
        out.push("\u6548\u679C #" + k + "\uFF1A" + fx.name + "  (matchName=" + fx.matchName + ")");
        out.push("==================");
        dump(fx, "");
        out.push("");
    }

    // \u5199\u5230\u684C\u9762/\u4E34\u65F6\u6587\u4EF6\uFF0C\u907F\u514D\u5BF9\u8BDD\u6846\u88C5\u4E0D\u4E0B
    var f = new File(Folder.desktop.fsName + "/ALPC_diag.txt");
    if (f.open("w")) {
        f.encoding = "UTF-8";
        f.write(out.join("\n"));
        f.close();
        alert("\u5DF2\u751F\u6210\u8BCA\u65AD\u6587\u4EF6\uFF1A\n" + f.fsName + "\n\n\u8BF7\u628A\u5B83\u53D1\u7ED9\u6211\u3002");
    } else {
        // \u5199\u4E0D\u8FDB\u6587\u4EF6\u5C31\u5206\u6BB5\u5F39\u51FA
        var chunk = 60;
        for (var s = 0; s < out.length; s += chunk) {
            alert(out.slice(s, s + chunk).join("\n"));
        }
    }
})();
