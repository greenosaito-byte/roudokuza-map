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
const fileInput = document.getElementById("excelFile");

  // Excel読込処理
fileInput.addEventListener("change", function (e) {

        const file = e.target.files[0];

        if (!file) return;

        const reader = new FileReader();

reader.onload = function(e) {
            const data = new Uint8Array(e.target.result);

            const workbook = XLSX.read(data, { type: "array" });

            const sheet = workbook.Sheets[workbook.SheetNames[0]];

            const rows = XLSX.utils.sheet_to_json(sheet);
            performanceData = rows;
            

performanceData.forEach(function(row) {
    const prefecture = (row[PREF_COLUMN] ?? "").trim();
    const city = (row[CITY_COLUMN] ?? "").trim();

    if (prefecture && city) {
        visitedCities.add(prefecture + city);
        const key = prefecture + city;

if (!performanceMap.has(key)) {
    performanceMap.set(key, []);
}

performanceMap.get(key).push({
    date: row["日付"] ?? "",
    venue: row["会場"] ?? "",
    title: row["演目"] ?? "",
    cast: row["共演"] ?? ""
});
    }
});

// console.log("公演した市区町村数:", visitedCities.size);

const cityCount = document.getElementById("cityCount");
cityCount.textContent = `公演市区町村数：${visitedCities.size}`;
const performanceCount = document.getElementById("performanceCount");
performanceCount.textContent = `公演件数：${performanceData.length}件`;
drawMap();
            document.getElementById("status").innerHTML =
                "読み込み完了　" + rows.length + "件";
                let html = "<h3>読み込んだデータ</h3>";

html += "<table border='1' cellspacing='0' cellpadding='5'>";

html += "<tr><th>日付</th><th>都道府県</th><th>市区町村</th><th>会場</th><th>演目</th><th>共演</th></tr>";

rows.forEach(function(row){

    html += "<tr>";

    html += "<td>" + (row["日付"] ?? "") + "</td>";

    html += "<td>" + (row["県"] ?? "") + "</td>";

    html += "<td>" + (row["市"] ?? "") + "</td>";

    html += "<td>" + (row["会場"] ?? "") + "</td>";

    html += "<td>" + (row["演目"] ?? "") + "</td>";

    html += "<td>" + (row["共演"] ?? "") + "</td>";

    html += "</tr>";

});
console.log("公演した市区町村数:", visitedCities.size);

html += "</table>";

// document.getElementById("result").innerHTML = html;
        };

        reader.readAsArrayBuffer(file);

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
    fetch("data/japan.geojson")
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