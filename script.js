// ======================================
// 朗読座 全国活動マップ
// メインプログラム
// ======================================

window.onload = function () {
// Excelの列名
const PREF_COLUMN = "県";
const CITY_COLUMN = "市";
    // データ保存用
let performanceData = [];
let visitedCities = new Set();
let performanceMap = new Map();
let propertyCheckDone = false;
   // Excelファイル選択
// performances.json を自動読み込み
fetch("performances.json")
    .then(response => response.json())
    .then(rows => {

        performanceData = rows;

        performanceData.forEach(function(row) {

            const prefecture = (row.prefecture ?? "").trim();
            const city = (row.city ?? "").trim();

            if (prefecture && city) {

                visitedCities.add(prefecture + city);

                const key = prefecture + city;

                if (!performanceMap.has(key)) {
                    performanceMap.set(key, []);
                }

                performanceMap.get(key).push({
                    date: row.date ?? "",
                    venue: row.venue ?? "",
                    title: row.title ?? "",
                    cast: row.cast ?? ""
                });
            }
        });

        const cityCount = document.getElementById("cityCount");
        cityCount.textContent =
            `公演市区町村数：${visitedCities.size}`;

        const performanceCount =
            document.getElementById("performanceCount");

        performanceCount.textContent =
            `公演件数：${performanceData.length}件`;

        drawMap();

        document.getElementById("status").innerHTML =
            "読み込み完了　" + rows.length + "件";
            // 公演一覧を新しい日付順で表示
const sortedRows = [...performanceData].sort(function(a, b) {

    const partsA = String(a.date).split("/");
    const partsB = String(b.date).split("/");

    const yearA = Number(partsA[0]);
    const monthA = Number(partsA[1]);
    const dayA = Number(partsA[2]);

    const yearB = Number(partsB[0]);
    const monthB = Number(partsB[1]);
    const dayB = Number(partsB[2]);

    if (yearA !== yearB) {
        return yearB - yearA;
    }

    if (monthA !== monthB) {
        return monthB - monthA;
    }

    return dayB - dayA;

});

const tableBody =
    document.getElementById("performanceTableBody");

sortedRows.forEach(function(row) {

    const tr = document.createElement("tr");

    tr.innerHTML =
        "<td>" + (row.date ?? "") + "</td>" +
        "<td>" + (row.prefecture ?? "") + "</td>" +
        "<td>" + (row.city ?? "") + "</td>" +
        "<td>" + (row.venue ?? "") + "</td>" +
        "<td>" + (row.title ?? "") + "</td>" +
        "<td>" + (row.cast ?? "") + "</td>";

    tableBody.appendChild(tr);

});
    })
    .catch(error => {
        console.error("performances.json の読み込みに失敗しました:", error);

        document.getElementById("status").innerHTML =
            "データの読み込みに失敗しました。";
    });
const map = L.map('map').setView([36.2, 138.2], 5);

setTimeout(() => {
    map.invalidateSize();
}, 100);

L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        attribution: "&copy; OpenStreetMap contributors"
    }
).addTo(map);
function drawMap() {
fetch("japan.geojson")
    .then(response => response.json())
    .then(data => {

            L.geoJSON(data, {

                style: function (feature) {

                    if (!propertyCheckDone) {
    console.log(feature.properties);
    propertyCheckDone = true;
}

                    const fullName = feature.properties.name || "";

let key = fullName;

// 政令指定都市の「区」を取り除く
key = key.replace(
    /(東京都|北海道|[^都道府県]+[府県])([^区]+市).*/,
    "$1$2"
);

                    if (visitedCities.has(key)) {
                        return {
                            color: "#666",
                            weight: 1,
                            fillColor: "#3B82F6",
                            fillOpacity: 0.8
                        };
                    }

                    return {
                        color: "#888",
                        weight: 0.6,
                        fillColor: "#eeeeee",
                        fillOpacity: 0.5
                    };
                 },

    onEachFeature: function (feature, layer) {

    layer.on("click", function () {

        const fullName = feature.properties.name || "";

        let key = fullName.replace(
            /(東京都|北海道|[^都道府県]+[府県])([^区]+市).*/,
            "$1$2"
        );

        const list = performanceMap.get(key);

        if (!list) {
            layer.bindPopup("<b>" + fullName + "</b><br>公演記録はありません。").openPopup();
            return;
        }

        let html = "<h3>" + fullName + "</h3>";

        list.forEach(function (item) {

            html +=
                "<hr>" +
                "<b>日付：</b>" + item.date + "<br>" +
                "<b>会場：</b>" + item.venue + "<br>" +
                "<b>演目：</b>" + item.title + "<br>" +
                "<b>共演：</b>" + item.cast + "<br>";

        });

        layer.bindPopup(html).openPopup();

    });

}

            }).addTo(map);

        });

}
};