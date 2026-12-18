var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/server/app.ts
var app_exports = {};
__export(app_exports, {
  app: () => app,
  fbConfig: () => fbConfig,
  isVercelRuntime: () => isVercelRuntime,
  markStartupLiveSyncCompleted: () => markStartupLiveSyncCompleted,
  runFacebookAutoPostCheck: () => runFacebookAutoPostCheck,
  runPostDrawLiveSyncCheck: () => runPostDrawLiveSyncCheck,
  runTelegramAutoScheduler: () => runTelegramAutoScheduler,
  scheduledPosts: () => scheduledPosts,
  syncAllLotteriesFromLive: () => syncAllLotteriesFromLive,
  syncLotteryFromLiveSource: () => syncLotteryFromLiveSource
});
module.exports = __toCommonJS(app_exports);
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_os = __toESM(require("os"), 1);
var import_dotenv = __toESM(require("dotenv"), 1);
var import_genai = require("@google/genai");

// src/data/laoLotteryHistory.ts
var LAO_ANIMALS = {
  "01": { name: "\u0E1B\u0E25\u0E32\u0E02\u0E32\u0E27", lao: "\u0E9B\u0EB2\u0E82\u0EB2\u0EA7", numbers: ["01", "41", "81"] },
  "02": { name: "\u0E2B\u0E2D\u0E22", lao: "\u0EAB\u0EAD\u0E8D", numbers: ["02", "42", "82"] },
  "03": { name: "\u0E2B\u0E48\u0E32\u0E19", lao: "\u0EAB\u0EC8\u0EB2\u0E99", numbers: ["03", "43", "83"] },
  "04": { name: "\u0E19\u0E01\u0E22\u0E39\u0E07", lao: "\u0E99\u0EBB\u0E81\u0E8D\u0EB9\u0E87", numbers: ["04", "44", "84"] },
  "05": { name: "\u0E2A\u0E34\u0E07\u0E42\u0E15", lao: "\u0EAA\u0EB4\u0E87\u0EC2\u0E95", numbers: ["05", "45", "85"] },
  "06": { name: "\u0E40\u0E2A\u0E37\u0E2D", lao: "\u0EC0\u0EAA\u0EB7\u0EAD", numbers: ["06", "46", "86"] },
  "07": { name: "\u0E2B\u0E21\u0E39", lao: "\u0EDD\u0EB9", numbers: ["07", "47", "87"] },
  "08": { name: "\u0E01\u0E23\u0E30\u0E15\u0E48\u0E32\u0E22", lao: "\u0E81\u0EB0\u0E95\u0EC8\u0EB2\u0E8D", numbers: ["08", "48", "88"] },
  "09": { name: "\u0E04\u0E27\u0E32\u0E22", lao: "\u0E84\u0EA7\u0EB2\u0E8D", numbers: ["09", "49", "89"] },
  "10": { name: "\u0E19\u0E32\u0E01", lao: "\u0E99\u0EB2\u0E81", numbers: ["10", "50", "90"] },
  "11": { name: "\u0E2B\u0E21\u0E32", lao: "\u0EDD\u0EB2", numbers: ["11", "51", "91"] },
  "12": { name: "\u0E21\u0E49\u0E32", lao: "\u0EA1\u0EC9\u0EB2", numbers: ["12", "52", "92"] },
  "13": { name: "\u0E0A\u0E49\u0E32\u0E07", lao: "\u0E8A\u0EC9\u0EB2\u0E87", numbers: ["13", "53", "93"] },
  "14": { name: "\u0E41\u0E21\u0E27\u0E1B\u0E48\u0E32", lao: "\u0EC1\u0EA1\u0EA7\u0E9B\u0EC8\u0EB2", numbers: ["14", "54", "94"] },
  "15": { name: "\u0E2B\u0E19\u0E39", lao: "\u0EDC\u0EB9", numbers: ["15", "55", "95"] },
  "16": { name: "\u0E1C\u0E36\u0E49\u0E07", lao: "\u0EC0\u0E9C\u0EB4\u0EC9\u0E87", numbers: ["16", "56", "96"] },
  "17": { name: "\u0E19\u0E01\u0E1E\u0E34\u0E23\u0E32\u0E1A", lao: "\u0E99\u0EBB\u0E81\u0E81\u0EB2\u0E87\u0EC1\u0E81", numbers: ["17", "57", "97"] },
  "18": { name: "\u0E41\u0E21\u0E27\u0E14\u0E33", lao: "\u0EC1\u0EA1\u0EA7\u0E9A\u0EC9\u0EB2\u0E99", numbers: ["18", "58", "98"] },
  "19": { name: "\u0E44\u0E01\u0E48\u0E1B\u0E48\u0E32", lao: "\u0EC4\u0E81\u0EC8\u0E9B\u0EC8\u0EB2", numbers: ["19", "59", "99"] },
  "20": { name: "\u0E15\u0E30\u0E02\u0E32\u0E1A", lao: "\u0E82\u0EB5\u0EC9\u0EC0\u0E82\u0EB1\u0E9A", numbers: ["20", "60", "00"] },
  "21": { name: "\u0E19\u0E01\u0E19\u0E32\u0E07\u0E41\u0E2D\u0E48\u0E19", lao: "\u0E99\u0EBB\u0E81\u0E99\u0EB2\u0E87\u0EC1\u0EAD\u0EC8\u0E99", numbers: ["21", "61"] },
  "22": { name: "\u0E19\u0E01\u0E1E\u0E34\u0E23\u0E32\u0E1A\u0E1B\u0E48\u0E32", lao: "\u0E99\u0EBB\u0E81\u0EC0\u0E82\u0EBB\u0EB2", numbers: ["22", "62"] },
  "23": { name: "\u0E25\u0E34\u0E07", lao: "\u0EA5\u0EB5\u0E87", numbers: ["23", "63"] },
  "24": { name: "\u0E01\u0E1A", lao: "\u0E81\u0EBB\u0E9A", numbers: ["24", "64"] },
  "25": { name: "\u0E40\u0E2B\u0E22\u0E35\u0E48\u0E22\u0E27", lao: "\u0EC1\u0EAB\u0EBC\u0EA7", numbers: ["25", "65"] },
  "26": { name: "\u0E21\u0E31\u0E07\u0E01\u0E23\u0E1A\u0E34\u0E19", lao: "\u0EA1\u0EB1\u0E87\u0E81\u0EAD\u0E99", numbers: ["26", "66"] },
  "27": { name: "\u0E40\u0E15\u0E48\u0E32", lao: "\u0EC0\u0E95\u0EBB\u0EC8\u0EB2", numbers: ["27", "67"] },
  "28": { name: "\u0E44\u0E01\u0E48\u0E1A\u0E49\u0E32\u0E19", lao: "\u0EC4\u0E81\u0EC8", numbers: ["28", "68"] },
  "29": { name: "\u0E1E\u0E0D\u0E32\u0E19\u0E32\u0E04/\u0E07\u0E39\u0E43\u0E2B\u0E0D\u0E48", lao: "\u0E9E\u0EB0\u0E8D\u0EB2\u0E99\u0EB2\u0E81/\u0E87\u0EB9\u0EC3\u0EAB\u0E8D\u0EC8", numbers: ["29", "69"] },
  "30": { name: "\u0E1B\u0E25\u0E32\u0E40\u0E07\u0E34\u0E19", lao: "\u0E9B\u0EB2\u0EC0\u0E87\u0EB4\u0E99", numbers: ["30", "70"] },
  "31": { name: "\u0E01\u0E38\u0E49\u0E07", lao: "\u0E81\u0EB8\u0EC9\u0E87", numbers: ["31", "71"] },
  "32": { name: "\u0E07\u0E39\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E21", lao: "\u0E87\u0EB9\u0EC0\u0EAB\u0EBC\u0EB7\u0EAD\u0EA1", numbers: ["32", "72"] },
  "33": { name: "\u0E41\u0E21\u0E07\u0E21\u0E38\u0E21", lao: "\u0EC1\u0EA1\u0E87\u0EA1\u0EB8\u0EA1", numbers: ["33", "73"] },
  "34": { name: "\u0E01\u0E27\u0E32\u0E07", lao: "\u0E81\u0EA7\u0EB2\u0E87", numbers: ["34", "74"] },
  "35": { name: "\u0E41\u0E1E\u0E30", lao: "\u0EC1\u0E9A\u0EC9", numbers: ["35", "75"] },
  "36": { name: "\u0E2D\u0E35\u0E40\u0E2B\u0E47\u0E19", lao: "\u0EC0\u0EAB\u0E87\u0EB1\u0E99", numbers: ["36", "76"] },
  "37": { name: "\u0E1B\u0E25\u0E32\u0E0B\u0E34\u0E27", lao: "\u0E9B\u0EB2\u0E8A\u0EB4\u0EA7", numbers: ["37", "77"] },
  "38": { name: "\u0E15\u0E31\u0E27\u0E40\u0E21\u0E48\u0E19", lao: "\u0EC0\u0E21\u0E48\u0E19", numbers: ["38", "78"] },
  "39": { name: "\u0E1B\u0E39", lao: "\u0E9B\u0EB9", numbers: ["39", "79"] },
  "40": { name: "\u0E19\u0E01\u0E2D\u0E34\u0E19\u0E17\u0E23\u0E35", lao: "\u0E99\u0EBB\u0E81\u0EAD\u0EB4\u0E99\u0E8A\u0EB5", numbers: ["40", "80"] }
};
var HISTORICAL_DRAWS = [
  {
    id: "lao-2026-12-11",
    drawDate: "2026-12-11",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "772909",
    fourDigits: "2909",
    threeDigitsTop: "909",
    twoDigitsTop: "09",
    twoDigitsBottom: "29",
    animalName: "\u0E04\u0E27\u0E32\u0E22",
    animalNumber: "09"
  },
  {
    id: "lao-2026-12-10",
    drawDate: "2026-12-10",
    drawDateThai: "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Thursday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
    sixDigits: "153838",
    fourDigits: "3838",
    threeDigitsTop: "838",
    twoDigitsTop: "38",
    twoDigitsBottom: "38",
    animalName: "\u0E15\u0E31\u0E27\u0E40\u0E21\u0E48\u0E19",
    animalNumber: "38"
  },
  {
    id: "lao-2026-12-09",
    drawDate: "2026-12-09",
    drawDateThai: "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "299223",
    fourDigits: "9223",
    threeDigitsTop: "223",
    twoDigitsTop: "23",
    twoDigitsBottom: "92",
    animalName: "\u0E25\u0E34\u0E07",
    animalNumber: "23"
  },
  {
    id: "lao-2026-12-08",
    drawDate: "2026-12-08",
    drawDateThai: "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Tuesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
    sixDigits: "083215",
    fourDigits: "3215",
    threeDigitsTop: "215",
    twoDigitsTop: "15",
    twoDigitsBottom: "32",
    animalName: "\u0E2B\u0E19\u0E39",
    animalNumber: "15"
  },
  {
    id: "lao-2026-12-07",
    drawDate: "2026-12-07",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "775683",
    fourDigits: "5683",
    threeDigitsTop: "683",
    twoDigitsTop: "83",
    twoDigitsBottom: "56",
    animalName: "\u0E2B\u0E48\u0E32\u0E19",
    animalNumber: "83"
  },
  {
    id: "lao-2026-12-04",
    drawDate: "2026-12-04",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "780354",
    fourDigits: "0354",
    threeDigitsTop: "354",
    twoDigitsTop: "54",
    twoDigitsBottom: "03",
    animalName: "\u0E41\u0E21\u0E27\u0E1B\u0E48\u0E32",
    animalNumber: "54"
  },
  {
    id: "lao-2026-12-03",
    drawDate: "2026-12-03",
    drawDateThai: "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Thursday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
    sixDigits: "712972",
    fourDigits: "2972",
    threeDigitsTop: "972",
    twoDigitsTop: "72",
    twoDigitsBottom: "29",
    animalName: "\u0E07\u0E39\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E21",
    animalNumber: "72"
  },
  {
    id: "lao-2026-12-01",
    drawDate: "2026-12-01",
    drawDateThai: "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Tuesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
    sixDigits: "421737",
    fourDigits: "1737",
    threeDigitsTop: "737",
    twoDigitsTop: "37",
    twoDigitsBottom: "17",
    animalName: "\u0E1B\u0E25\u0E32\u0E0B\u0E34\u0E27",
    animalNumber: "37"
  },
  {
    id: "lao-2026-11-30",
    drawDate: "2026-11-30",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "750705",
    fourDigits: "0705",
    threeDigitsTop: "705",
    twoDigitsTop: "05",
    twoDigitsBottom: "07",
    animalName: "\u0E2A\u0E34\u0E07\u0E42\u0E15",
    animalNumber: "05"
  },
  {
    id: "lao-2026-11-27",
    drawDate: "2026-11-27",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "104103",
    fourDigits: "4103",
    threeDigitsTop: "103",
    twoDigitsTop: "03",
    twoDigitsBottom: "41",
    animalName: "\u0E2B\u0E48\u0E32\u0E19",
    animalNumber: "03"
  },
  {
    id: "lao-2026-11-26",
    drawDate: "2026-11-26",
    drawDateThai: "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Thursday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
    sixDigits: "117823",
    fourDigits: "7823",
    threeDigitsTop: "823",
    twoDigitsTop: "23",
    twoDigitsBottom: "78",
    animalName: "\u0E25\u0E34\u0E07",
    animalNumber: "23"
  },
  {
    id: "lao-2026-11-25",
    drawDate: "2026-11-25",
    drawDateThai: "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "261801",
    fourDigits: "1801",
    threeDigitsTop: "801",
    twoDigitsTop: "01",
    twoDigitsBottom: "18",
    animalName: "\u0E1B\u0E25\u0E32\u0E02\u0E32\u0E27",
    animalNumber: "01"
  },
  {
    id: "lao-2026-11-24",
    drawDate: "2026-11-24",
    drawDateThai: "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Tuesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
    sixDigits: "230179",
    fourDigits: "0179",
    threeDigitsTop: "179",
    twoDigitsTop: "79",
    twoDigitsBottom: "01",
    animalName: "\u0E1B\u0E39",
    animalNumber: "79"
  },
  {
    id: "lao-2026-11-23",
    drawDate: "2026-11-23",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "575791",
    fourDigits: "5791",
    threeDigitsTop: "791",
    twoDigitsTop: "91",
    twoDigitsBottom: "57",
    animalName: "\u0E2B\u0E21\u0E32",
    animalNumber: "91"
  },
  {
    id: "lao-2026-11-20",
    drawDate: "2026-11-20",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "603947",
    fourDigits: "3947",
    threeDigitsTop: "947",
    twoDigitsTop: "47",
    twoDigitsBottom: "39",
    animalName: "\u0E2B\u0E21\u0E39",
    animalNumber: "47"
  },
  {
    id: "lao-2026-11-19",
    drawDate: "2026-11-19",
    drawDateThai: "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Thursday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
    sixDigits: "928727",
    fourDigits: "8727",
    threeDigitsTop: "727",
    twoDigitsTop: "27",
    twoDigitsBottom: "87",
    animalName: "\u0E40\u0E15\u0E48\u0E32",
    animalNumber: "27"
  },
  {
    id: "lao-2026-11-18",
    drawDate: "2026-11-18",
    drawDateThai: "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "265341",
    fourDigits: "5341",
    threeDigitsTop: "341",
    twoDigitsTop: "41",
    twoDigitsBottom: "53",
    animalName: "\u0E1B\u0E25\u0E32\u0E02\u0E32\u0E27",
    animalNumber: "41"
  },
  {
    id: "lao-2026-11-17",
    drawDate: "2026-11-17",
    drawDateThai: "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Tuesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
    sixDigits: "489441",
    fourDigits: "9441",
    threeDigitsTop: "441",
    twoDigitsTop: "41",
    twoDigitsBottom: "94",
    animalName: "\u0E1B\u0E25\u0E32\u0E02\u0E32\u0E27",
    animalNumber: "41"
  },
  {
    id: "lao-2026-11-16",
    drawDate: "2026-11-16",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "460071",
    fourDigits: "0071",
    threeDigitsTop: "071",
    twoDigitsTop: "71",
    twoDigitsBottom: "00",
    animalName: "\u0E01\u0E38\u0E49\u0E07",
    animalNumber: "71"
  },
  {
    id: "lao-2026-11-13",
    drawDate: "2026-11-13",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "290900",
    fourDigits: "0900",
    threeDigitsTop: "900",
    twoDigitsTop: "00",
    twoDigitsBottom: "09",
    animalName: "\u0E15\u0E30\u0E02\u0E32\u0E1A",
    animalNumber: "00"
  },
  {
    id: "lao-2026-11-11",
    drawDate: "2026-11-11",
    drawDateThai: "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "522193",
    fourDigits: "2193",
    threeDigitsTop: "193",
    twoDigitsTop: "93",
    twoDigitsBottom: "21",
    animalName: "\u0E0A\u0E49\u0E32\u0E07",
    animalNumber: "93"
  },
  {
    id: "lao-2026-11-09",
    drawDate: "2026-11-09",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "337038",
    fourDigits: "7038",
    threeDigitsTop: "038",
    twoDigitsTop: "38",
    twoDigitsBottom: "70",
    animalName: "\u0E15\u0E31\u0E27\u0E40\u0E21\u0E48\u0E19",
    animalNumber: "38"
  },
  {
    id: "lao-2026-11-06",
    drawDate: "2026-11-06",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "835174",
    fourDigits: "5174",
    threeDigitsTop: "174",
    twoDigitsTop: "74",
    twoDigitsBottom: "51",
    animalName: "\u0E01\u0E27\u0E32\u0E07",
    animalNumber: "74"
  },
  {
    id: "lao-2026-11-04",
    drawDate: "2026-11-04",
    drawDateThai: "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "492683",
    fourDigits: "2683",
    threeDigitsTop: "683",
    twoDigitsTop: "83",
    twoDigitsBottom: "26",
    animalName: "\u0E2B\u0E48\u0E32\u0E19",
    animalNumber: "83"
  },
  {
    id: "lao-2026-11-02",
    drawDate: "2026-11-02",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "710928",
    fourDigits: "0928",
    threeDigitsTop: "928",
    twoDigitsTop: "28",
    twoDigitsBottom: "09",
    animalName: "\u0E44\u0E01\u0E48\u0E1A\u0E49\u0E32\u0E19",
    animalNumber: "28"
  },
  {
    id: "lao-2026-10-30",
    drawDate: "2026-10-30",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "154869",
    fourDigits: "4869",
    threeDigitsTop: "869",
    twoDigitsTop: "69",
    twoDigitsBottom: "48",
    animalName: "\u0E1E\u0E0D\u0E32\u0E19\u0E32\u0E04",
    animalNumber: "69"
  },
  {
    id: "lao-2026-10-28",
    drawDate: "2026-10-28",
    drawDateThai: "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "379205",
    fourDigits: "9205",
    threeDigitsTop: "205",
    twoDigitsTop: "05",
    twoDigitsBottom: "92",
    animalName: "\u0E2A\u0E34\u0E07\u0E42\u0E15",
    animalNumber: "05"
  },
  {
    id: "lao-2026-10-26",
    drawDate: "2026-10-26",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "608342",
    fourDigits: "8342",
    threeDigitsTop: "342",
    twoDigitsTop: "42",
    twoDigitsBottom: "83",
    animalName: "\u0E2B\u0E2D\u0E22",
    animalNumber: "42"
  },
  {
    id: "lao-2026-10-23",
    drawDate: "2026-10-23",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 23 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "241758",
    fourDigits: "1758",
    threeDigitsTop: "758",
    twoDigitsTop: "58",
    twoDigitsBottom: "17",
    animalName: "\u0E41\u0E21\u0E27\u0E14\u0E33",
    animalNumber: "58"
  },
  {
    id: "lao-2026-10-21",
    drawDate: "2026-10-21",
    drawDateThai: "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "983614",
    fourDigits: "3614",
    threeDigitsTop: "614",
    twoDigitsTop: "14",
    twoDigitsBottom: "36",
    animalName: "\u0E41\u0E21\u0E27\u0E1B\u0E48\u0E32",
    animalNumber: "14"
  },
  {
    id: "lao-2026-10-19",
    drawDate: "2026-10-19",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 19 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "562187",
    fourDigits: "2187",
    threeDigitsTop: "187",
    twoDigitsTop: "87",
    twoDigitsBottom: "21",
    animalName: "\u0E2B\u0E21\u0E39",
    animalNumber: "87"
  },
  {
    id: "lao-2026-10-16",
    drawDate: "2026-10-16",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 16 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "725490",
    fourDigits: "5490",
    threeDigitsTop: "490",
    twoDigitsTop: "90",
    twoDigitsBottom: "54",
    animalName: "\u0E19\u0E32\u0E01",
    animalNumber: "90"
  },
  {
    id: "lao-2026-10-14",
    drawDate: "2026-10-14",
    drawDateThai: "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "814329",
    fourDigits: "4329",
    threeDigitsTop: "329",
    twoDigitsTop: "29",
    twoDigitsBottom: "43",
    animalName: "\u0E1E\u0E0D\u0E32\u0E19\u0E32\u0E04",
    animalNumber: "29"
  },
  {
    id: "lao-2026-10-12",
    drawDate: "2026-10-12",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 12 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "390653",
    fourDigits: "0653",
    threeDigitsTop: "653",
    twoDigitsTop: "53",
    twoDigitsBottom: "06",
    animalName: "\u0E0A\u0E49\u0E32\u0E07",
    animalNumber: "53"
  },
  {
    id: "lao-2026-10-09",
    drawDate: "2026-10-09",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 9 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "147820",
    fourDigits: "7820",
    threeDigitsTop: "820",
    twoDigitsTop: "20",
    twoDigitsBottom: "78",
    animalName: "\u0E15\u0E30\u0E02\u0E32\u0E1A",
    animalNumber: "20"
  },
  {
    id: "lao-2026-10-07",
    drawDate: "2026-10-07",
    drawDateThai: "\u0E1E\u0E38\u0E18 7 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "603941",
    fourDigits: "3941",
    threeDigitsTop: "941",
    twoDigitsTop: "41",
    twoDigitsBottom: "39",
    animalName: "\u0E1B\u0E25\u0E32\u0E02\u0E32\u0E27",
    animalNumber: "41"
  },
  {
    id: "lao-2026-10-05",
    drawDate: "2026-10-05",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 5 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "458216",
    fourDigits: "8216",
    threeDigitsTop: "216",
    twoDigitsTop: "16",
    twoDigitsBottom: "82",
    animalName: "\u0E1C\u0E36\u0E49\u0E07",
    animalNumber: "16"
  },
  {
    id: "lao-2026-10-02",
    drawDate: "2026-10-02",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 2 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "931562",
    fourDigits: "1562",
    threeDigitsTop: "562",
    twoDigitsTop: "62",
    twoDigitsBottom: "15",
    animalName: "\u0E19\u0E01\u0E1E\u0E34\u0E23\u0E32\u0E1A\u0E1B\u0E48\u0E32",
    animalNumber: "62"
  },
  {
    id: "lao-2026-09-30",
    drawDate: "2026-09-30",
    drawDateThai: "\u0E1E\u0E38\u0E18 30 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "286475",
    fourDigits: "6475",
    threeDigitsTop: "475",
    twoDigitsTop: "75",
    twoDigitsBottom: "64",
    animalName: "\u0E41\u0E1E\u0E30",
    animalNumber: "75"
  },
  {
    id: "lao-2026-09-28",
    drawDate: "2026-09-28",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 28 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "579138",
    fourDigits: "9138",
    threeDigitsTop: "138",
    twoDigitsTop: "38",
    twoDigitsBottom: "91",
    animalName: "\u0E15\u0E31\u0E27\u0E40\u0E21\u0E48\u0E19",
    animalNumber: "38"
  },
  {
    id: "lao-2026-09-25",
    drawDate: "2026-09-25",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 25 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "820493",
    fourDigits: "0493",
    threeDigitsTop: "493",
    twoDigitsTop: "93",
    twoDigitsBottom: "04",
    animalName: "\u0E0A\u0E49\u0E32\u0E07",
    animalNumber: "93"
  },
  {
    id: "lao-2026-09-23",
    drawDate: "2026-09-23",
    drawDateThai: "\u0E1E\u0E38\u0E18 23 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "714682",
    fourDigits: "4682",
    threeDigitsTop: "682",
    twoDigitsTop: "82",
    twoDigitsBottom: "46",
    animalName: "\u0E2B\u0E2D\u0E22",
    animalNumber: "82"
  },
  {
    id: "lao-2026-09-21",
    drawDate: "2026-09-21",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "349027",
    fourDigits: "9027",
    threeDigitsTop: "027",
    twoDigitsTop: "27",
    twoDigitsBottom: "90",
    animalName: "\u0E40\u0E15\u0E48\u0E32",
    animalNumber: "27"
  },
  {
    id: "lao-2026-09-18",
    drawDate: "2026-09-18",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "603814",
    fourDigits: "3814",
    threeDigitsTop: "814",
    twoDigitsTop: "14",
    twoDigitsBottom: "38",
    animalName: "\u0E41\u0E21\u0E27\u0E1B\u0E48\u0E32",
    animalNumber: "14"
  },
  {
    id: "lao-2026-09-16",
    drawDate: "2026-09-16",
    drawDateThai: "\u0E1E\u0E38\u0E18 16 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "482596",
    fourDigits: "2596",
    threeDigitsTop: "596",
    twoDigitsTop: "96",
    twoDigitsBottom: "25",
    animalName: "\u0E1C\u0E36\u0E49\u0E07",
    animalNumber: "96"
  },
  {
    id: "lao-2026-09-14",
    drawDate: "2026-09-14",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "195730",
    fourDigits: "5730",
    threeDigitsTop: "730",
    twoDigitsTop: "30",
    twoDigitsBottom: "57",
    animalName: "\u0E1B\u0E25\u0E32\u0E40\u0E07\u0E34\u0E19",
    animalNumber: "30"
  },
  {
    id: "lao-2026-09-11",
    drawDate: "2026-09-11",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "937145",
    fourDigits: "7145",
    threeDigitsTop: "145",
    twoDigitsTop: "45",
    twoDigitsBottom: "71",
    animalName: "\u0E2A\u0E34\u0E07\u0E42\u0E15",
    animalNumber: "45"
  },
  {
    id: "lao-2026-09-09",
    drawDate: "2026-09-09",
    drawDateThai: "\u0E1E\u0E38\u0E18 9 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "561803",
    fourDigits: "1803",
    threeDigitsTop: "803",
    twoDigitsTop: "03",
    twoDigitsBottom: "18",
    animalName: "\u0E2B\u0E48\u0E32\u0E19",
    animalNumber: "03"
  },
  {
    id: "lao-2026-09-07",
    drawDate: "2026-09-07",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "284069",
    fourDigits: "4069",
    threeDigitsTop: "069",
    twoDigitsTop: "69",
    twoDigitsBottom: "40",
    animalName: "\u0E1E\u0E0D\u0E32\u0E19\u0E32\u0E04",
    animalNumber: "69"
  },
  {
    id: "lao-2026-09-04",
    drawDate: "2026-09-04",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "740952",
    fourDigits: "0952",
    threeDigitsTop: "952",
    twoDigitsTop: "52",
    twoDigitsBottom: "09",
    animalName: "\u0E21\u0E49\u0E32",
    animalNumber: "52"
  },
  {
    id: "lao-2026-09-02",
    drawDate: "2026-09-02",
    drawDateThai: "\u0E1E\u0E38\u0E18 2 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "315286",
    fourDigits: "5286",
    threeDigitsTop: "286",
    twoDigitsTop: "86",
    twoDigitsBottom: "52",
    animalName: "\u0E40\u0E2A\u0E37\u0E2D",
    animalNumber: "86"
  },
  {
    id: "lao-2026-08-31",
    drawDate: "2026-08-31",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 31 \u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "698371",
    fourDigits: "8371",
    threeDigitsTop: "371",
    twoDigitsTop: "71",
    twoDigitsBottom: "83",
    animalName: "\u0E01\u0E38\u0E49\u0E07",
    animalNumber: "71"
  },
  {
    id: "lao-2026-08-28",
    drawDate: "2026-08-28",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 28 \u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "824109",
    fourDigits: "4109",
    threeDigitsTop: "109",
    twoDigitsTop: "09",
    twoDigitsBottom: "41",
    animalName: "\u0E04\u0E27\u0E32\u0E22",
    animalNumber: "09"
  },
  {
    id: "lao-2026-08-26",
    drawDate: "2026-08-26",
    drawDateThai: "\u0E1E\u0E38\u0E18 26 \u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "173542",
    fourDigits: "3542",
    threeDigitsTop: "542",
    twoDigitsTop: "42",
    twoDigitsBottom: "35",
    animalName: "\u0E2B\u0E2D\u0E22",
    animalNumber: "42"
  },
  {
    id: "lao-2026-08-24",
    drawDate: "2026-08-24",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 24 \u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "950284",
    fourDigits: "0284",
    threeDigitsTop: "284",
    twoDigitsTop: "84",
    twoDigitsBottom: "02",
    animalName: "\u0E19\u0E01\u0E22\u0E39\u0E07",
    animalNumber: "84"
  },
  {
    id: "lao-2026-08-21",
    drawDate: "2026-08-21",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 21 \u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "468715",
    fourDigits: "8715",
    threeDigitsTop: "715",
    twoDigitsTop: "15",
    twoDigitsBottom: "87",
    animalName: "\u0E2B\u0E19\u0E39",
    animalNumber: "15"
  },
  {
    id: "lao-2026-08-19",
    drawDate: "2026-08-19",
    drawDateThai: "\u0E1E\u0E38\u0E18 19 \u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "321976",
    fourDigits: "1976",
    threeDigitsTop: "976",
    twoDigitsTop: "76",
    twoDigitsBottom: "19",
    animalName: "\u0E2D\u0E35\u0E40\u0E2B\u0E47\u0E19",
    animalNumber: "76"
  },
  {
    id: "lao-2026-08-17",
    drawDate: "2026-08-17",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 17 \u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "704329",
    fourDigits: "4329",
    threeDigitsTop: "329",
    twoDigitsTop: "29",
    twoDigitsBottom: "43",
    animalName: "\u0E1E\u0E0D\u0E32\u0E19\u0E32\u0E04",
    animalNumber: "29"
  },
  {
    id: "lao-2026-08-14",
    drawDate: "2026-08-14",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 14 \u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "592640",
    fourDigits: "2640",
    threeDigitsTop: "640",
    twoDigitsTop: "40",
    twoDigitsBottom: "26",
    animalName: "\u0E19\u0E01\u0E2D\u0E34\u0E19\u0E17\u0E23\u0E35",
    animalNumber: "40"
  },
  {
    id: "lao-2026-08-12",
    drawDate: "2026-08-12",
    drawDateThai: "\u0E1E\u0E38\u0E18 12 \u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "836017",
    fourDigits: "6017",
    threeDigitsTop: "017",
    twoDigitsTop: "17",
    twoDigitsBottom: "60",
    animalName: "\u0E19\u0E01\u0E1E\u0E34\u0E23\u0E32\u0E1A",
    animalNumber: "17"
  },
  {
    id: "lao-2026-08-10",
    drawDate: "2026-08-10",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 10 \u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "215893",
    fourDigits: "5893",
    threeDigitsTop: "893",
    twoDigitsTop: "93",
    twoDigitsBottom: "58",
    animalName: "\u0E0A\u0E49\u0E32\u0E07",
    animalNumber: "93"
  },
  {
    id: "lao-2026-08-07",
    drawDate: "2026-08-07",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 7 \u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "649128",
    fourDigits: "9128",
    threeDigitsTop: "128",
    twoDigitsTop: "28",
    twoDigitsBottom: "91",
    animalName: "\u0E44\u0E01\u0E48\u0E1A\u0E49\u0E32\u0E19",
    animalNumber: "28"
  },
  {
    id: "lao-2026-08-05",
    drawDate: "2026-08-05",
    drawDateThai: "\u0E1E\u0E38\u0E18 5 \u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "382451",
    fourDigits: "2451",
    threeDigitsTop: "451",
    twoDigitsTop: "51",
    twoDigitsBottom: "24",
    animalName: "\u0E2B\u0E21\u0E32",
    animalNumber: "51"
  },
  {
    id: "lao-2026-08-03",
    drawDate: "2026-08-03",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 3 \u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "750364",
    fourDigits: "0364",
    threeDigitsTop: "364",
    twoDigitsTop: "64",
    twoDigitsBottom: "03",
    animalName: "\u0E01\u0E1A",
    animalNumber: "64"
  },
  {
    id: "lao-2026-07-31",
    drawDate: "2026-07-31",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 31 \u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "194782",
    fourDigits: "4782",
    threeDigitsTop: "782",
    twoDigitsTop: "82",
    twoDigitsBottom: "47",
    animalName: "\u0E2B\u0E2D\u0E22",
    animalNumber: "82"
  },
  {
    id: "lao-2026-07-29",
    drawDate: "2026-07-29",
    drawDateThai: "\u0E1E\u0E38\u0E18 29 \u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "928506",
    fourDigits: "8506",
    threeDigitsTop: "506",
    twoDigitsTop: "06",
    twoDigitsBottom: "85",
    animalName: "\u0E40\u0E2A\u0E37\u0E2D",
    animalNumber: "06"
  },
  {
    id: "lao-2026-07-27",
    drawDate: "2026-07-27",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 27 \u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "631479",
    fourDigits: "1479",
    threeDigitsTop: "479",
    twoDigitsTop: "79",
    twoDigitsBottom: "14",
    animalName: "\u0E1B\u0E39",
    animalNumber: "79"
  },
  {
    id: "lao-2026-07-24",
    drawDate: "2026-07-24",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 24 \u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "507832",
    fourDigits: "7832",
    threeDigitsTop: "832",
    twoDigitsTop: "32",
    twoDigitsBottom: "78",
    animalName: "\u0E07\u0E39\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E21",
    animalNumber: "32"
  },
  {
    id: "lao-2026-07-22",
    drawDate: "2026-07-22",
    drawDateThai: "\u0E1E\u0E38\u0E18 22 \u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "846195",
    fourDigits: "6195",
    threeDigitsTop: "195",
    twoDigitsTop: "95",
    twoDigitsBottom: "61",
    animalName: "\u0E2B\u0E19\u0E39",
    animalNumber: "95"
  },
  {
    id: "lao-2026-07-20",
    drawDate: "2026-07-20",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 20 \u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "379248",
    fourDigits: "9248",
    threeDigitsTop: "248",
    twoDigitsTop: "48",
    twoDigitsBottom: "92",
    animalName: "\u0E01\u0E23\u0E30\u0E15\u0E48\u0E32\u0E22",
    animalNumber: "48"
  },
  {
    id: "lao-2026-07-17",
    drawDate: "2026-07-17",
    drawDateThai: "\u0E28\u0E38\u0E01\u0E23\u0E4C 17 \u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Friday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
    sixDigits: "215063",
    fourDigits: "5063",
    threeDigitsTop: "063",
    twoDigitsTop: "63",
    twoDigitsBottom: "50",
    animalName: "\u0E25\u0E34\u0E07",
    animalNumber: "63"
  },
  {
    id: "lao-2026-07-15",
    drawDate: "2026-07-15",
    drawDateThai: "\u0E1E\u0E38\u0E18 15 \u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Wednesday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
    sixDigits: "783419",
    fourDigits: "3419",
    threeDigitsTop: "419",
    twoDigitsTop: "19",
    twoDigitsBottom: "34",
    animalName: "\u0E44\u0E01\u0E48\u0E1B\u0E48\u0E32",
    animalNumber: "19"
  },
  {
    id: "lao-2026-07-13",
    drawDate: "2026-07-13",
    drawDateThai: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 13 \u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21 2569",
    dayOfWeek: "Monday",
    dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
    sixDigits: "460871",
    fourDigits: "0871",
    threeDigitsTop: "871",
    twoDigitsTop: "71",
    twoDigitsBottom: "08",
    animalName: "\u0E01\u0E38\u0E49\u0E07",
    animalNumber: "71"
  }
];

// src/data/hanoiLotteryHistory.ts
var THAI_MONTHS = [
  "\u0E21\u0E01\u0E23\u0E32\u0E04\u0E21",
  "\u0E01\u0E38\u0E21\u0E20\u0E32\u0E1E\u0E31\u0E19\u0E18\u0E4C",
  "\u0E21\u0E35\u0E19\u0E32\u0E04\u0E21",
  "\u0E40\u0E21\u0E29\u0E32\u0E22\u0E19",
  "\u0E1E\u0E24\u0E29\u0E20\u0E32\u0E04\u0E21",
  "\u0E21\u0E34\u0E16\u0E38\u0E19\u0E32\u0E22\u0E19",
  "\u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21",
  "\u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21",
  "\u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19",
  "\u0E15\u0E38\u0E25\u0E32\u0E04\u0E21",
  "\u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19",
  "\u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21"
];
var DAY_META = {
  0: { en: "Sunday", th: "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C", shortTh: "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C" },
  1: { en: "Monday", th: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C", shortTh: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C" },
  2: { en: "Tuesday", th: "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23", shortTh: "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23" },
  3: { en: "Wednesday", th: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18", shortTh: "\u0E1E\u0E38\u0E18" },
  4: { en: "Thursday", th: "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35", shortTh: "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35" },
  5: { en: "Friday", th: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C", shortTh: "\u0E28\u0E38\u0E01\u0E23\u0E4C" },
  6: { en: "Saturday", th: "\u0E27\u0E31\u0E19\u0E40\u0E2A\u0E32\u0E23\u0E4C", shortTh: "\u0E40\u0E2A\u0E32\u0E23\u0E4C" }
};
var HANOI_TUPLES = [
  ["2026-12-13", "56008", "86"],
  ["2026-12-12", "86211", "95"],
  ["2026-12-11", "15871", "68"],
  ["2026-12-10", "79951", "05"],
  ["2026-12-09", "42177", "76"],
  ["2026-12-08", "72985", "08"],
  ["2026-12-07", "43923", "31"],
  ["2026-12-06", "28649", "53"],
  ["2026-12-05", "90016", "98"],
  ["2026-12-04", "33320", "88"],
  ["2026-12-03", "10768", "07"],
  ["2026-12-02", "87304", "29"],
  ["2026-12-01", "35839", "61"],
  ["2026-11-30", "41369", "01"],
  ["2026-11-29", "62612", "49"],
  ["2026-11-28", "24191", "33"],
  ["2026-11-27", "75334", "92"],
  ["2026-11-26", "09621", "11"],
  ["2026-11-25", "05302", "91"],
  ["2026-11-24", "17489", "30"],
  ["2026-11-23", "94495", "45"],
  ["2026-11-22", "92286", "21"],
  ["2026-11-21", "06804", "86"],
  ["2026-11-20", "10760", "87"],
  ["2026-11-19", "15178", "62"],
  ["2026-11-18", "21915", "95"],
  ["2026-11-17", "29865", "20"],
  ["2026-11-16", "97403", "14"],
  ["2026-11-15", "61225", "38"],
  ["2026-11-14", "20893", "91"],
  ["2026-11-13", "75451", "01"],
  ["2026-11-12", "43454", "76"],
  ["2026-11-11", "74129", "79"],
  ["2026-11-10", "73683", "92"],
  ["2026-11-09", "03372", "96"],
  ["2026-11-08", "38926", "90"],
  ["2026-11-07", "95014", "96"],
  ["2026-11-06", "62477", "82"],
  ["2026-11-05", "24502", "00"],
  ["2026-11-04", "53046", "75"],
  ["2026-11-03", "74446", "71"],
  ["2026-11-02", "80129", "81"],
  ["2026-11-01", "03917", "88"],
  ["2026-10-31", "28457", "48"],
  ["2026-10-30", "69259", "81"],
  ["2026-10-29", "53401", "45"],
  ["2026-10-28", "74175", "90"],
  ["2026-10-27", "44691", "16"],
  ["2026-10-26", "13221", "97"],
  ["2026-10-25", "30328", "43"],
  ["2026-10-24", "45932", "30"],
  ["2026-10-23", "97067", "88"],
  ["2026-10-22", "25814", "13"],
  ["2026-10-21", "94163", "91"],
  ["2026-10-20", "86809", "41"],
  ["2026-10-19", "55390", "66"],
  ["2026-10-18", "84642", "53"],
  ["2026-10-17", "64538", "77"],
  ["2026-10-16", "63756", "98"],
  ["2026-10-15", "62066", "76"],
  ["2026-10-14", "28259", "63"],
  ["2026-10-13", "53618", "79"],
  ["2026-10-12", "38287", "80"],
  ["2026-10-11", "07363", "24"],
  ["2026-10-10", "82153", "34"],
  ["2026-10-09", "20635", "82"],
  ["2026-10-08", "43339", "43"],
  ["2026-10-07", "56488", "38"],
  ["2026-10-06", "12554", "33"],
  ["2026-10-05", "19654", "19"],
  ["2026-10-04", "82951", "35"],
  ["2026-10-03", "77961", "14"],
  ["2026-10-02", "24483", "99"],
  ["2026-10-01", "40208", "35"],
  ["2026-09-30", "95242", "85"],
  ["2026-09-29", "05651", "89"],
  ["2026-09-28", "77115", "08"],
  ["2026-09-27", "55473", "70"],
  ["2026-09-26", "18132", "93"],
  ["2026-09-25", "34465", "30"],
  ["2026-09-24", "78196", "82"],
  ["2026-09-23", "76406", "50"],
  ["2026-09-22", "31922", "92"],
  ["2026-09-21", "40432", "99"],
  ["2026-09-20", "21538", "48"],
  ["2026-09-19", "73412", "14"],
  ["2026-09-18", "27367", "32"],
  ["2026-09-17", "71960", "51"],
  ["2026-09-16", "96344", "72"],
  ["2026-09-15", "31429", "41"],
  ["2026-09-14", "74522", "92"],
  ["2026-09-13", "83799", "29"],
  ["2026-09-12", "58851", "35"],
  ["2026-09-11", "29352", "83"],
  ["2026-09-10", "30981", "95"],
  ["2026-09-09", "94504", "65"],
  ["2026-09-08", "39687", "87"],
  ["2026-09-07", "34990", "49"],
  ["2026-09-06", "61435", "76"],
  ["2026-09-05", "24037", "04"],
  ["2026-09-04", "50066", "52"],
  ["2026-09-03", "39511", "56"],
  ["2026-09-02", "44542", "43"],
  ["2026-09-01", "05521", "64"],
  ["2026-08-31", "35644", "80"],
  ["2026-08-30", "83772", "85"],
  ["2026-08-29", "90737", "83"]
];
var HANOI_HISTORICAL_DRAWS = HANOI_TUPLES.map(([drawDate, fiveDigits, bottom2]) => {
  const [y, m, d] = drawDate.split("-").map((v) => parseInt(v, 10));
  const dt = new Date(Date.UTC(y, m - 1, d));
  const meta = DAY_META[dt.getUTCDay()] || DAY_META[1];
  const fourDigits = fiveDigits.slice(-4);
  const threeDigitsTop = fiveDigits.slice(-3);
  const twoDigitsTop = fiveDigits.slice(-2);
  const isPartial = !/^\d{5}$/.test(fiveDigits);
  return {
    id: `hanoi-${drawDate}`,
    drawDate,
    drawDateThai: `${meta.shortTh} ${d} ${THAI_MONTHS[m - 1]} ${y + 543}`,
    dayOfWeek: meta.en,
    dayOfWeekThai: meta.th,
    sixDigits: fiveDigits,
    fourDigits,
    threeDigitsTop,
    twoDigitsTop,
    twoDigitsBottom: bottom2,
    ...isPartial ? { isPartial: true } : {}
  };
});

// src/data/malayLotteryHistory.ts
var THAI_MONTHS2 = [
  "\u0E21\u0E01\u0E23\u0E32\u0E04\u0E21",
  "\u0E01\u0E38\u0E21\u0E20\u0E32\u0E1E\u0E31\u0E19\u0E18\u0E4C",
  "\u0E21\u0E35\u0E19\u0E32\u0E04\u0E21",
  "\u0E40\u0E21\u0E29\u0E32\u0E22\u0E19",
  "\u0E1E\u0E24\u0E29\u0E20\u0E32\u0E04\u0E21",
  "\u0E21\u0E34\u0E16\u0E38\u0E19\u0E32\u0E22\u0E19",
  "\u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21",
  "\u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21",
  "\u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19",
  "\u0E15\u0E38\u0E25\u0E32\u0E04\u0E21",
  "\u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19",
  "\u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21"
];
var DAY_META2 = {
  0: { en: "Sunday", th: "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C", shortTh: "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C" },
  1: { en: "Monday", th: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C", shortTh: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C" },
  2: { en: "Tuesday", th: "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23", shortTh: "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23" },
  3: { en: "Wednesday", th: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18", shortTh: "\u0E1E\u0E38\u0E18" },
  4: { en: "Thursday", th: "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35", shortTh: "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35" },
  5: { en: "Friday", th: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C", shortTh: "\u0E28\u0E38\u0E01\u0E23\u0E4C" },
  6: { en: "Saturday", th: "\u0E27\u0E31\u0E19\u0E40\u0E2A\u0E32\u0E23\u0E4C", shortTh: "\u0E40\u0E2A\u0E32\u0E23\u0E4C" }
};
var MALAY_TUPLES = [
  ["2026-12-13", "4508", "68"],
  ["2026-12-12", "1345", "85"],
  ["2026-12-09", "3400", "90"],
  ["2026-12-06", "3663", "14"],
  ["2026-12-05", "9489", "38"],
  ["2026-12-02", "2246", "73"],
  ["2026-11-29", "5856", "72"],
  ["2026-11-28", "4113", "09"],
  ["2026-11-25", "8621", "62"],
  ["2026-11-22", "3661", "26"],
  ["2026-11-21", "5117", "67"],
  ["2026-11-18", "0630", "07"],
  ["2026-11-15", "6194", "37"],
  ["2026-11-14", "2850", "71"],
  ["2026-11-11", "9472", "18"],
  ["2026-11-08", "3065", "84"],
  ["2026-11-07", "7518", "29"],
  ["2026-11-04", "1439", "60"],
  ["2026-11-01", "8726", "45"],
  ["2026-10-31", "5091", "13"],
  ["2026-10-28", "4368", "92"],
  ["2026-10-25", "2947", "56"],
  ["2026-10-24", "6803", "24"],
  ["2026-10-21", "1574", "78"],
  ["2026-10-18", "9230", "41"],
  ["2026-10-17", "3785", "69"],
  ["2026-10-14", "8142", "05"],
  ["2026-10-11", "4609", "83"],
  ["2026-10-10", "7351", "27"],
  ["2026-10-07", "0928", "94"],
  ["2026-10-04", "5486", "16"],
  ["2026-10-03", "2617", "52"],
  ["2026-09-30", "8904", "70"],
  ["2026-09-27", "1359", "38"],
  ["2026-09-26", "6742", "81"],
  ["2026-09-23", "4087", "19"],
  ["2026-09-20", "9513", "64"],
  ["2026-09-19", "3268", "07"],
  ["2026-09-16", "7890", "43"],
  ["2026-09-13", "2145", "89"],
  ["2026-09-12", "5671", "32"],
  ["2026-09-09", "8034", "55"],
  ["2026-09-06", "1926", "76"],
  ["2026-09-05", "4758", "14"],
  ["2026-09-02", "6309", "90"],
  ["2026-08-30", "9182", "28"],
  ["2026-08-29", "0467", "61"],
  ["2026-08-26", "7521", "35"],
  ["2026-08-23", "3894", "47"],
  ["2026-08-22", "5240", "86"],
  ["2026-08-19", "8615", "02"],
  ["2026-08-16", "1073", "59"],
  ["2026-08-15", "6498", "21"],
  ["2026-08-12", "2736", "74"],
  ["2026-08-09", "9801", "48"],
  ["2026-08-08", "4152", "63"],
  ["2026-08-05", "7369", "10"],
  ["2026-08-02", "0584", "97"],
  ["2026-08-01", "5927", "33"],
  ["2026-07-29", "3416", "85"]
];
var MALAY_HISTORICAL_DRAWS = MALAY_TUPLES.map(([drawDate, fourDigits, bottom2]) => {
  const [y, m, d] = drawDate.split("-").map((v) => parseInt(v, 10));
  const dt = new Date(Date.UTC(y, m - 1, d));
  const meta = DAY_META2[dt.getUTCDay()] || DAY_META2[3];
  const threeDigitsTop = fourDigits.slice(-3);
  const twoDigitsTop = fourDigits.slice(-2);
  return {
    id: `malay-${drawDate}`,
    drawDate,
    drawDateThai: `${meta.shortTh} ${d} ${THAI_MONTHS2[m - 1]} ${y + 543}`,
    dayOfWeek: meta.en,
    dayOfWeekThai: meta.th,
    sixDigits: fourDigits,
    fourDigits,
    threeDigitsTop,
    twoDigitsTop,
    twoDigitsBottom: bottom2
  };
});

// src/data/thaiLotteryHistory.ts
var THAI_MONTHS3 = [
  "\u0E21\u0E01\u0E23\u0E32\u0E04\u0E21",
  "\u0E01\u0E38\u0E21\u0E20\u0E32\u0E1E\u0E31\u0E19\u0E18\u0E4C",
  "\u0E21\u0E35\u0E19\u0E32\u0E04\u0E21",
  "\u0E40\u0E21\u0E29\u0E32\u0E22\u0E19",
  "\u0E1E\u0E24\u0E29\u0E20\u0E32\u0E04\u0E21",
  "\u0E21\u0E34\u0E16\u0E38\u0E19\u0E32\u0E22\u0E19",
  "\u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21",
  "\u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21",
  "\u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19",
  "\u0E15\u0E38\u0E25\u0E32\u0E04\u0E21",
  "\u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19",
  "\u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21"
];
var DAY_META3 = {
  0: { en: "Sunday", th: "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C", shortTh: "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C" },
  1: { en: "Monday", th: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C", shortTh: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C" },
  2: { en: "Tuesday", th: "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23", shortTh: "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23" },
  3: { en: "Wednesday", th: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18", shortTh: "\u0E1E\u0E38\u0E18" },
  4: { en: "Thursday", th: "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35", shortTh: "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35" },
  5: { en: "Friday", th: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C", shortTh: "\u0E28\u0E38\u0E01\u0E23\u0E4C" },
  6: { en: "Saturday", th: "\u0E27\u0E31\u0E19\u0E40\u0E2A\u0E32\u0E23\u0E4C", shortTh: "\u0E40\u0E2A\u0E32\u0E23\u0E4C" }
};
var THAI_TUPLES = [
  ["2026-12-01", "272375", "83"],
  ["2026-11-16", "645654", "06"],
  ["2026-11-01", "423224", "85"],
  ["2026-10-16", "011781", "48"],
  ["2026-10-01", "402701", "70"],
  ["2026-09-16", "730640", "64"],
  ["2026-09-01", "417212", "04"],
  ["2026-08-16", "004615", "53"],
  ["2026-08-01", "932479", "69"],
  ["2026-07-16", "639214", "71"],
  ["2026-07-01", "751495", "62"],
  ["2026-06-16", "287184", "48"],
  ["2026-06-01", "173770", "95"],
  ["2026-05-16", "107387", "08"],
  ["2026-05-02", "536077", "43"],
  ["2026-04-16", "309612", "77"],
  ["2026-04-01", "292514", "47"],
  ["2026-03-16", "833009", "64"],
  ["2026-03-01", "820866", "06"],
  ["2026-02-16", "340563", "07"],
  ["2026-02-01", "174629", "48"],
  ["2026-01-17", "878972", "02"],
  ["2026-01-02", "837706", "16"],
  ["2025-12-16", "763895", "52"],
  ["2025-12-01", "461252", "22"],
  ["2025-11-16", "458145", "37"],
  ["2025-11-01", "345898", "87"],
  ["2025-10-16", "059696", "61"],
  ["2025-10-01", "876978", "77"],
  ["2025-09-16", "074646", "58"],
  ["2025-09-01", "506356", "31"],
  ["2025-08-16", "994865", "63"],
  ["2025-08-01", "811852", "50"],
  ["2025-07-16", "245324", "26"],
  ["2025-07-01", "949246", "91"],
  ["2025-06-16", "507392", "06"],
  ["2025-06-01", "559352", "20"],
  ["2025-05-16", "251309", "87"],
  ["2025-05-02", "213388", "06"],
  ["2025-04-16", "266227", "85"],
  ["2025-04-01", "669687", "36"],
  ["2025-03-16", "757563", "32"]
];
var THAI_HISTORICAL_DRAWS = THAI_TUPLES.map(([drawDate, sixDigits, twoBottom]) => {
  const [y, m, d] = drawDate.split("-").map((n) => parseInt(n, 10));
  const dt = new Date(Date.UTC(y, m - 1, d));
  const meta = DAY_META3[dt.getUTCDay()] || DAY_META3[0];
  return {
    id: `thai-${drawDate}`,
    drawDate,
    drawDateThai: `${meta.shortTh} ${d} ${THAI_MONTHS3[m - 1]} ${y + 543}`,
    dayOfWeek: meta.en,
    dayOfWeekThai: meta.th,
    sixDigits,
    fourDigits: sixDigits.slice(-4),
    threeDigitsTop: sixDigits.slice(-3),
    twoDigitsTop: sixDigits.slice(-2),
    twoDigitsBottom: twoBottom
  };
});

// src/data/baacLotteryHistory.ts
var THAI_MONTHS4 = [
  "\u0E21\u0E01\u0E23\u0E32\u0E04\u0E21",
  "\u0E01\u0E38\u0E21\u0E20\u0E32\u0E1E\u0E31\u0E19\u0E18\u0E4C",
  "\u0E21\u0E35\u0E19\u0E32\u0E04\u0E21",
  "\u0E40\u0E21\u0E29\u0E32\u0E22\u0E19",
  "\u0E1E\u0E24\u0E29\u0E20\u0E32\u0E04\u0E21",
  "\u0E21\u0E34\u0E16\u0E38\u0E19\u0E32\u0E22\u0E19",
  "\u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21",
  "\u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21",
  "\u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19",
  "\u0E15\u0E38\u0E25\u0E32\u0E04\u0E21",
  "\u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19",
  "\u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21"
];
var DAY_META4 = {
  0: { en: "Sunday", th: "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C", shortTh: "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C" },
  1: { en: "Monday", th: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C", shortTh: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C" },
  2: { en: "Tuesday", th: "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23", shortTh: "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23" },
  3: { en: "Wednesday", th: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18", shortTh: "\u0E1E\u0E38\u0E18" },
  4: { en: "Thursday", th: "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35", shortTh: "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35" },
  5: { en: "Friday", th: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C", shortTh: "\u0E28\u0E38\u0E01\u0E23\u0E4C" },
  6: { en: "Saturday", th: "\u0E27\u0E31\u0E19\u0E40\u0E2A\u0E32\u0E23\u0E4C", shortTh: "\u0E40\u0E2A\u0E32\u0E23\u0E4C" }
};
var BAAC_TUPLES = [
  ["2026-11-16", "6034966"],
  ["2026-10-16", "9221612"],
  ["2026-09-16", "1957762"],
  ["2026-08-16", "2098087"],
  ["2026-07-16", "7168233"],
  ["2026-06-16", "1452574"],
  ["2026-05-16", "6505322"],
  ["2026-04-16", "2785159"],
  ["2026-03-16", "7599628"],
  ["2026-02-16", "4100973"],
  ["2026-01-17", "5389559"],
  ["2025-12-16", "3626923"],
  ["2025-11-16", "8339520"],
  ["2025-10-16", "5430353"],
  ["2025-09-16", "8247090"],
  ["2025-08-16", "5238101"],
  ["2025-07-16", "4212141"],
  ["2025-06-16", "4743958"],
  ["2025-05-16", "1623183"],
  ["2025-04-16", "3138675"],
  ["2025-03-16", "6091621"],
  ["2025-02-16", "7997807"],
  ["2025-01-17", "7005233"],
  ["2024-12-16", "0602349"],
  ["2024-11-16", "8713875"],
  ["2024-10-16", "2062002"],
  ["2024-09-16", "4853401"],
  ["2024-08-16", "2566295"],
  ["2024-07-16", "9006921"],
  ["2024-06-16", "7394953"],
  ["2024-05-16", "1205989"],
  ["2024-04-16", "3918303"],
  ["2024-03-16", "7579356"],
  ["2024-02-16", "4568249"],
  ["2024-01-17", "0990750"]
];
var BAAC_HISTORICAL_DRAWS = BAAC_TUPLES.map(([drawDate, prize1]) => {
  const [y, m, d] = drawDate.split("-").map((n) => parseInt(n, 10));
  const dt = new Date(Date.UTC(y, m - 1, d));
  const meta = DAY_META4[dt.getUTCDay()] || DAY_META4[0];
  return {
    id: `baac-${drawDate}`,
    drawDate,
    drawDateThai: `${meta.shortTh} ${d} ${THAI_MONTHS4[m - 1]} ${y + 543}`,
    dayOfWeek: meta.en,
    dayOfWeekThai: meta.th,
    sixDigits: prize1.slice(-6),
    fourDigits: prize1.slice(-4),
    threeDigitsTop: prize1.slice(-3),
    twoDigitsTop: prize1.slice(-2),
    twoDigitsBottom: prize1.slice(2, 4)
  };
});

// src/data/gsbLotteryHistory.ts
var THAI_MONTHS5 = [
  "\u0E21\u0E01\u0E23\u0E32\u0E04\u0E21",
  "\u0E01\u0E38\u0E21\u0E20\u0E32\u0E1E\u0E31\u0E19\u0E18\u0E4C",
  "\u0E21\u0E35\u0E19\u0E32\u0E04\u0E21",
  "\u0E40\u0E21\u0E29\u0E32\u0E22\u0E19",
  "\u0E1E\u0E24\u0E29\u0E20\u0E32\u0E04\u0E21",
  "\u0E21\u0E34\u0E16\u0E38\u0E19\u0E32\u0E22\u0E19",
  "\u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21",
  "\u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21",
  "\u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19",
  "\u0E15\u0E38\u0E25\u0E32\u0E04\u0E21",
  "\u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19",
  "\u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21"
];
var DAY_META5 = {
  0: { en: "Sunday", th: "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C", shortTh: "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C" },
  1: { en: "Monday", th: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C", shortTh: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C" },
  2: { en: "Tuesday", th: "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23", shortTh: "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23" },
  3: { en: "Wednesday", th: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18", shortTh: "\u0E1E\u0E38\u0E18" },
  4: { en: "Thursday", th: "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35", shortTh: "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35" },
  5: { en: "Friday", th: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C", shortTh: "\u0E28\u0E38\u0E01\u0E23\u0E4C" },
  6: { en: "Saturday", th: "\u0E27\u0E31\u0E19\u0E40\u0E2A\u0E32\u0E23\u0E4C", shortTh: "\u0E40\u0E2A\u0E32\u0E23\u0E4C" }
};
var GSB_TUPLES = [
  ["2026-12-01", "6476250", "9988165"],
  ["2026-11-16", "8980716", "0126907"],
  ["2026-11-01", "2280071", "6771992"],
  ["2026-10-16", "2093952", "7625991"],
  ["2026-10-01", "8234591", "9768660"],
  ["2026-09-16", "1996039", "7062045"],
  ["2026-09-01", "3137051", "5834884"],
  ["2026-08-16", "8107497", "7077965"],
  ["2026-08-01", "6706555", "0389782"],
  ["2026-07-16", "8137094", "6451680"],
  ["2026-07-01", "8178884", "6898632"],
  ["2026-06-16", "7728833", "4041767"],
  ["2026-06-01", "9534781", "9864703"],
  ["2026-05-16", "4095899", "8705603"],
  ["2026-05-02", "0860959", "2694681"],
  ["2026-04-16", "4125945", "4647615"],
  ["2026-04-01", "6009254", "9299451"],
  ["2026-03-16", "7623395", "2514568"],
  ["2026-03-01", "5401379", "0731246"],
  ["2026-02-16", "3812966", "9845409"],
  ["2026-01-16", "2191095", "1044380"],
  ["2025-12-30", "1388327", "1270879"],
  ["2025-12-16", "4379649", "7973160"],
  ["2025-12-01", "9123959", "0826147"],
  ["2025-11-16", "4050300", "4414661"],
  ["2025-10-16", "1807159", "7092411"],
  ["2025-10-01", "4804475", "7841735"],
  ["2025-09-16", "9421278", "8258353"],
  ["2025-09-01", "2470811", "4985014"],
  ["2025-08-16", "6624087", "7199284"],
  ["2025-08-01", "5771383", "5923781"],
  ["2025-07-16", "9312918", "1117149"],
  ["2025-07-01", "7904356", "6012149"],
  ["2025-06-16", "9515211", "6037476"],
  ["2025-06-01", "4806900", "8508980"],
  ["2025-05-16", "6478420", "3630176"],
  ["2025-05-02", "1128470", "1287148"],
  ["2025-04-16", "5686653", "4278121"],
  ["2025-04-01", "4538132", "8546741"],
  ["2025-03-16", "1623195", "6115941"]
];
var GSB_HISTORICAL_DRAWS = GSB_TUPLES.map(([drawDate, rank1, rank2]) => {
  const [y, m, d] = drawDate.split("-").map((n) => parseInt(n, 10));
  const dt = new Date(Date.UTC(y, m - 1, d));
  const meta = DAY_META5[dt.getUTCDay()] || DAY_META5[0];
  return {
    id: `gsb-${drawDate}`,
    drawDate,
    drawDateThai: `${meta.shortTh} ${d} ${THAI_MONTHS5[m - 1]} ${y + 543}`,
    dayOfWeek: meta.en,
    dayOfWeekThai: meta.th,
    sixDigits: rank1.slice(-6),
    fourDigits: rank1.slice(-4),
    threeDigitsTop: rank1.slice(-3),
    twoDigitsTop: rank1.slice(-2),
    twoDigitsBottom: rank2.slice(-2)
  };
});

// src/utils/lotteryTypes.ts
var LOTTERY_CONFIGS = {
  lao: {
    id: "lao",
    name: "\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27\u0E1E\u0E31\u0E12\u0E19\u0E32",
    shortName: "\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27",
    flag: "\u{1F1F1}\u{1F1E6}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E2B\u0E22\u0E38\u0E14\u0E40\u0E2A\u0E32\u0E23\u0E4C\u2013\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C)",
    drawHour: 20,
    drawMinute: 30,
    drawTimeLabel: "20:30 \u0E19.",
    cutoffTotalMin: 20 * 60 + 35,
    defaultAlertTime: "17:30",
    defaultDaysAheadPost: 5,
    fullDigitsLabel: "6 \u0E15\u0E31\u0E27\u0E40\u0E15\u0E47\u0E21",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1E\u0E31\u0E12\u0E19\u0E32",
    hasAnimals: true,
    accentColor: "amber",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 #\u0E27\u0E34\u0E48\u0E07\u0E23\u0E39\u0E14\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 #2\u0E15\u0E31\u0E27\u0E1A\u0E19 #15\u0E0A\u0E38\u0E14\u0E01\u0E31\u0E19\u0E2B\u0E25\u0E38\u0E14 #\u0E2B\u0E27\u0E22\u0E1E\u0E31\u0E12\u0E19\u0E32 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27"
  },
  hanoi: {
    id: "hanoi",
    name: "\u0E2B\u0E27\u0E22\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21\u0E1B\u0E01\u0E15\u0E34 (\u0E2E\u0E32\u0E19\u0E2D\u0E22\u0E1B\u0E01\u0E15\u0E34)",
    shortName: "\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21/\u0E2E\u0E32\u0E19\u0E2D\u0E22",
    flag: "\u{1F1FB}\u{1F1F3}",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawScheduleLabel: "\u0E2D\u0E2D\u0E01\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E17\u0E38\u0E01\u0E27\u0E31\u0E19 (\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C)",
    drawHour: 18,
    drawMinute: 30,
    drawTimeLabel: "18:30 \u0E19.",
    cutoffTotalMin: 18 * 60 + 35,
    defaultAlertTime: "16:30",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "5 \u0E15\u0E31\u0E27\u0E1E\u0E34\u0E40\u0E28\u0E29",
    fullDigitsLength: 5,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19",
    hasAnimals: false,
    accentColor: "rose",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21-\u0E2E\u0E32\u0E19\u0E2D\u0E22 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21\u0E1B\u0E01\u0E15\u0E34 #\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21\u0E1B\u0E01\u0E15\u0E34 #\u0E2B\u0E27\u0E22\u0E2E\u0E32\u0E19\u0E2D\u0E22 #\u0E2E\u0E32\u0E19\u0E2D\u0E22\u0E1B\u0E01\u0E15\u0E34 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21 #\u0E27\u0E34\u0E48\u0E07\u0E23\u0E39\u0E14\u0E2E\u0E32\u0E19\u0E2D\u0E22 #15\u0E0A\u0E38\u0E14\u0E01\u0E31\u0E19\u0E2B\u0E25\u0E38\u0E14 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2E\u0E32\u0E19\u0E2D\u0E22"
  },
  malay: {
    id: "malay",
    name: "\u0E2B\u0E27\u0E22\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C (Magnum 4D)",
    shortName: "\u0E2B\u0E27\u0E22\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C",
    flag: "\u{1F1F2}\u{1F1FE}",
    drawDays: [0, 3, 6],
    drawScheduleLabel: "\u0E1E\u0E38\u0E18 \u2022 \u0E40\u0E2A\u0E32\u0E23\u0E4C \u2022 \u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C",
    drawHour: 18,
    drawMinute: 30,
    drawTimeLabel: "18:30 \u0E19.",
    cutoffTotalMin: 18 * 60 + 35,
    defaultAlertTime: "16:30",
    defaultDaysAheadPost: 2,
    fullDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E17\u0E35\u0E48 1",
    fullDigitsLength: 4,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E15\u0E23\u0E07",
    hasAnimals: false,
    accentColor: "cyan",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C #Magnum4D #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C #\u0E27\u0E34\u0E48\u0E07\u0E23\u0E39\u0E14\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C #2\u0E15\u0E31\u0E27\u0E1A\u0E19 #15\u0E0A\u0E38\u0E14\u0E01\u0E31\u0E19\u0E2B\u0E25\u0E38\u0E14 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C"
  },
  thai: {
    id: "thai",
    name: "\u0E2B\u0E27\u0E22\u0E23\u0E31\u0E10\u0E1A\u0E32\u0E25\u0E44\u0E17\u0E22 (\u0E2A\u0E25\u0E32\u0E01\u0E01\u0E34\u0E19\u0E41\u0E1A\u0E48\u0E07\u0E2F)",
    shortName: "\u0E2B\u0E27\u0E22\u0E44\u0E17\u0E22",
    flag: "\u{1F1F9}\u{1F1ED}",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawDatesOfMonth: [1, 16],
    drawScheduleLabel: "\u0E17\u0E38\u0E01\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48 1 \u0E41\u0E25\u0E30 16 \u0E02\u0E2D\u0E07\u0E40\u0E14\u0E37\u0E2D\u0E19",
    drawHour: 15,
    drawMinute: 30,
    drawTimeLabel: "15:30 \u0E19.",
    cutoffTotalMin: 15 * 60 + 35,
    defaultAlertTime: "18:00",
    alertDaysBefore: 1,
    defaultDaysAheadPost: 5,
    fullDigitsLabel: "\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E17\u0E35\u0E48 1 (6 \u0E15\u0E31\u0E27)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E17\u0E49\u0E32\u0E22\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E17\u0E35\u0E48 1",
    hasAnimals: false,
    accentColor: "indigo",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E23\u0E31\u0E10\u0E1A\u0E32\u0E25\u0E44\u0E17\u0E22 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E44\u0E17\u0E22 #\u0E2B\u0E27\u0E22\u0E23\u0E31\u0E10\u0E1A\u0E32\u0E25 #\u0E2A\u0E25\u0E32\u0E01\u0E01\u0E34\u0E19\u0E41\u0E1A\u0E48\u0E07\u0E23\u0E31\u0E10\u0E1A\u0E32\u0E25 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E44\u0E17\u0E22 #\u0E23\u0E39\u0E1419\u0E1B\u0E23\u0E30\u0E15\u0E39 #2\u0E15\u0E31\u0E27\u0E1A\u0E19 #2\u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07"
  },
  baac: {
    id: "baac",
    name: "\u0E2B\u0E27\u0E22 \u0E18.\u0E01.\u0E2A. (\u0E2A\u0E25\u0E32\u0E01\u0E2D\u0E2D\u0E21\u0E17\u0E23\u0E31\u0E1E\u0E22\u0E4C)",
    shortName: "\u0E2B\u0E27\u0E22 \u0E18.\u0E01.\u0E2A.",
    flag: "\u{1F33E}",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawDatesOfMonth: [16],
    drawScheduleLabel: "\u0E17\u0E38\u0E01\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48 16 \u0E02\u0E2D\u0E07\u0E40\u0E14\u0E37\u0E2D\u0E19",
    drawHour: 10,
    drawMinute: 30,
    drawTimeLabel: "10:30 \u0E19.",
    cutoffTotalMin: 10 * 60 + 35,
    defaultAlertTime: "18:00",
    alertDaysBefore: 1,
    defaultDaysAheadPost: 3,
    fullDigitsLabel: "\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E17\u0E35\u0E48 1 (\u0E17\u0E49\u0E32\u0E22 6 \u0E15\u0E31\u0E27)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E17\u0E49\u0E32\u0E22\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E17\u0E35\u0E48 1",
    hasAnimals: false,
    accentColor: "emerald",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22 \u0E18.\u0E01.\u0E2A. AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E18\u0E01\u0E2A #\u0E2A\u0E25\u0E32\u0E01\u0E18\u0E01\u0E2A #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E18\u0E01\u0E2A #\u0E23\u0E39\u0E1419\u0E1B\u0E23\u0E30\u0E15\u0E39 #2\u0E15\u0E31\u0E27\u0E1A\u0E19 #2\u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E18\u0E01\u0E2A"
  },
  gsb: {
    id: "gsb",
    name: "\u0E2A\u0E25\u0E32\u0E01\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19\u0E1E\u0E34\u0E40\u0E28\u0E29 (\u0E2B\u0E27\u0E22\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19)",
    shortName: "\u0E2B\u0E27\u0E22\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19",
    flag: "\u{1F3E6}",
    drawDays: [0, 1, 2, 3, 4, 5, 6],
    drawDatesOfMonth: [1, 16],
    drawScheduleLabel: "10:30 \u0E19. (\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E28\u0E1C\u0E25\u0E04\u0E23\u0E1A 11:10 \u0E19.) \u0E17\u0E38\u0E01\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48 1 \u0E41\u0E25\u0E30 16 \u0E02\u0E2D\u0E07\u0E40\u0E14\u0E37\u0E2D\u0E19",
    drawHour: 10,
    drawMinute: 30,
    drawTimeLabel: "10:30 \u0E19.",
    cutoffTotalMin: 10 * 60 + 35,
    defaultAlertTime: "18:00",
    alertDaysBefore: 1,
    defaultDaysAheadPost: 3,
    fullDigitsLabel: "\u0E2D\u0E31\u0E19\u0E14\u0E31\u0E1A 1 (\u0E17\u0E49\u0E32\u0E22 6 \u0E15\u0E31\u0E27)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E17\u0E49\u0E32\u0E22\u0E2D\u0E31\u0E19\u0E14\u0E31\u0E1A 1",
    hasAnimals: false,
    accentColor: "pink",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19 #\u0E2A\u0E25\u0E32\u0E01\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19\u0E1E\u0E34\u0E40\u0E28\u0E29 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19 #\u0E23\u0E39\u0E1419\u0E1B\u0E23\u0E30\u0E15\u0E39 #2\u0E15\u0E31\u0E27\u0E1A\u0E19 #2\u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19"
  }
};
var ALL_LOTTERY_TYPES = ["lao", "hanoi", "malay", "thai", "baac", "gsb"];
function isLotteryDrawOnDate(cfg, bangkokUtcDate) {
  if (cfg.drawDatesOfMonth && cfg.drawDatesOfMonth.length > 0) {
    return cfg.drawDatesOfMonth.includes(bangkokUtcDate.getUTCDate());
  }
  return cfg.drawDays.includes(bangkokUtcDate.getUTCDay());
}
function isLotteryAlertOnDate(cfg, bangkokUtcDate) {
  const offsetDays = cfg.alertDaysBefore || 0;
  if (offsetDays <= 0) {
    return isLotteryDrawOnDate(cfg, bangkokUtcDate);
  }
  const targetDrawDate = new Date(bangkokUtcDate.getTime() + offsetDays * 24 * 60 * 60 * 1e3);
  return isLotteryDrawOnDate(cfg, targetDrawDate);
}

// src/utils/lotteryStats.ts
function findAnimalForNumber(twoDigits) {
  for (const [, animal] of Object.entries(LAO_ANIMALS)) {
    if (animal.numbers.includes(twoDigits)) {
      return { name: animal.name, number: twoDigits };
    }
  }
  const numVal = parseInt(twoDigits, 10) || 1;
  const fallbackKey = String((numVal - 1) % 40 + 1).padStart(2, "0");
  const found = LAO_ANIMALS[fallbackKey] || LAO_ANIMALS["01"];
  return { name: found.name, number: twoDigits };
}
function generateUniquePermutations3D(code) {
  const chars = code.split("");
  const set = /* @__PURE__ */ new Set();
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (j === i) continue;
      for (let k = 0; k < 3; k++) {
        if (k === i || k === j) continue;
        set.add(`${chars[i]}${chars[j]}${chars[k]}`);
      }
    }
  }
  return Array.from(set);
}
function getUpcomingLaoDraw(refDate = /* @__PURE__ */ new Date(), daysAheadPosting, draws = HISTORICAL_DRAWS, lotteryType = "lao") {
  const cfg = LOTTERY_CONFIGS[lotteryType] || LOTTERY_CONFIGS.lao;
  const effectiveDaysAhead = daysAheadPosting ?? cfg.defaultDaysAheadPost;
  const thaiMonths = [
    "\u0E21\u0E01\u0E23\u0E32\u0E04\u0E21",
    "\u0E01\u0E38\u0E21\u0E20\u0E32\u0E1E\u0E31\u0E19\u0E18\u0E4C",
    "\u0E21\u0E35\u0E19\u0E32\u0E04\u0E21",
    "\u0E40\u0E21\u0E29\u0E32\u0E22\u0E19",
    "\u0E1E\u0E24\u0E29\u0E20\u0E32\u0E04\u0E21",
    "\u0E21\u0E34\u0E16\u0E38\u0E19\u0E32\u0E22\u0E19",
    "\u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21",
    "\u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21",
    "\u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19",
    "\u0E15\u0E38\u0E25\u0E32\u0E04\u0E21",
    "\u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19",
    "\u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21"
  ];
  const bangkokRef = new Date(refDate.getTime() + 7 * 60 * 60 * 1e3);
  const candidate = new Date(Date.UTC(bangkokRef.getUTCFullYear(), bangkokRef.getUTCMonth(), bangkokRef.getUTCDate()));
  const sortedDraws = [...draws].sort((a, b) => b.drawDate.localeCompare(a.drawDate));
  const latestDrawnDate = sortedDraws[0]?.drawDate || "2026-11-13";
  const formatDateStr = (d) => {
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
  };
  const todayStr = formatDateStr(candidate);
  const currentTotalMin = bangkokRef.getUTCHours() * 60 + bangkokRef.getUTCMinutes();
  const isPastDrawCutoffToday = currentTotalMin > cfg.cutoffTotalMin;
  let guardDays = 0;
  while (guardDays < 62 && (!isLotteryDrawOnDate(cfg, candidate) || formatDateStr(candidate) <= latestDrawnDate || isPastDrawCutoffToday && formatDateStr(candidate) === todayStr)) {
    candidate.setUTCDate(candidate.getUTCDate() + 1);
    guardDays++;
  }
  const dayNum = candidate.getUTCDay();
  const dayMap = {
    0: { dayOfWeek: "Sunday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C" },
    1: { dayOfWeek: "Monday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C" },
    2: { dayOfWeek: "Tuesday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23" },
    3: { dayOfWeek: "Wednesday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18" },
    4: { dayOfWeek: "Thursday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35" },
    5: { dayOfWeek: "Friday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C" },
    6: { dayOfWeek: "Saturday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E40\u0E2A\u0E32\u0E23\u0E4C" }
  };
  const { dayOfWeek, dayOfWeekThai } = dayMap[dayNum] || { dayOfWeek: "Wednesday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18" };
  const year = candidate.getUTCFullYear();
  const month = candidate.getUTCMonth();
  const date = candidate.getUTCDate();
  const drawDateStr = formatDateStr(candidate);
  const thaiYear = year + 543;
  const drawDateThai = `${dayOfWeekThai}\u0E17\u0E35\u0E48 ${date} ${thaiMonths[month]} ${thaiYear}`;
  const postDate = new Date(candidate.getTime());
  postDate.setUTCDate(postDate.getUTCDate() - effectiveDaysAhead);
  const pYear = postDate.getUTCFullYear();
  const pMonth = postDate.getUTCMonth();
  const pDate = postDate.getUTCDate();
  const postDateStr = `${pYear}-${String(pMonth + 1).padStart(2, "0")}-${String(pDate).padStart(2, "0")}`;
  const pThaiYear = pYear + 543;
  const postScheduledDateThai = `${pDate} ${thaiMonths[pMonth]} ${pThaiYear}`;
  const refDayUTC = new Date(Date.UTC(bangkokRef.getUTCFullYear(), bangkokRef.getUTCMonth(), bangkokRef.getUTCDate()));
  const diffMsDraw = candidate.getTime() - refDayUTC.getTime();
  const daysUntilDraw = Math.max(0, Math.ceil(diffMsDraw / (1e3 * 60 * 60 * 24)));
  const diffMsPost = postDate.getTime() - refDayUTC.getTime();
  const daysUntilPost = Math.ceil(diffMsPost / (1e3 * 60 * 60 * 24));
  return {
    lotteryType,
    drawDate: drawDateStr,
    drawDateThai,
    dayOfWeek,
    dayOfWeekThai,
    drawTime: cfg.drawTimeLabel,
    postScheduledDate: postDateStr,
    postScheduledDateThai,
    daysUntilDraw,
    daysUntilPost
  };
}
function positionalGapCurve(g) {
  if (g === 0) return 4;
  if (g <= 2) return 14;
  if (g <= 5) return 28;
  if (g <= 8) return 38;
  if (g <= 11) return 44;
  if (g <= 14) return 32;
  return 16;
}
function positionalGapCurveSmooth(g) {
  if (g === 0) return 6;
  if (g <= 2) return 14;
  if (g <= 5) return 26;
  if (g <= 8) return 36;
  if (g <= 11) return 42;
  return 32;
}
function diversifyTwoDigitPairs(pairs, maxCap = 8, maxSameDigit = 2) {
  const out = [];
  const tCnt = new Array(10).fill(0);
  const uCnt = new Array(10).fill(0);
  for (const p of pairs) {
    if (out.length >= maxCap) break;
    const t = parseInt(p.pair[0], 10);
    const u = parseInt(p.pair[1], 10);
    if (tCnt[t] < maxSameDigit && uCnt[u] < maxSameDigit) {
      out.push(p.pair);
      tCnt[t]++;
      uCnt[u]++;
    }
  }
  for (const p of pairs) {
    if (out.length >= maxCap) break;
    if (!out.includes(p.pair)) out.push(p.pair);
  }
  return out;
}
function threeDigitGapCurve(g) {
  if (g === 0) return 6;
  if (g === 1) return 18;
  if (g === 2) return 32;
  if (g === 3) return 44;
  if (g === 4) return 48;
  if (g === 5) return 44;
  if (g === 6) return 26;
  if (g === 7) return 18;
  return 12;
}
function computeDedicatedBottomPairs(drawsDescending, lotteryType = "lao") {
  const valid = drawsDescending.filter((d) => /^\d{2}$/.test(d.twoDigitsBottom));
  const n = valid.length;
  if (n === 0) {
    return ["18", "39", "57", "94", "01", "26", "47", "82"];
  }
  if (lotteryType === "hanoi") {
    const all4Cnt20 = new Array(10).fill(0);
    const tCnt35 = new Array(10).fill(0);
    const uCnt35 = new Array(10).fill(0);
    const tTrans2 = Array.from({ length: 10 }, () => new Array(10).fill(0.5));
    const uTrans2 = Array.from({ length: 10 }, () => new Array(10).fill(0.5));
    valid.forEach((d, age) => {
      const t = parseInt(d.twoDigitsBottom[0], 10);
      const u = parseInt(d.twoDigitsBottom[1], 10);
      if (age < 20) {
        const top2 = /^\d{2}$/.test(d.twoDigitsTop) ? d.twoDigitsTop : (d.threeDigitsTop || "").slice(-2);
        for (const ch of `${top2}${d.twoDigitsBottom}`) {
          const dg = parseInt(ch, 10);
          if (!Number.isNaN(dg)) all4Cnt20[dg]++;
        }
      }
      if (age < 35) {
        tCnt35[t]++;
        uCnt35[u]++;
      }
      if (age < 50 && age + 1 < n) {
        const pt = parseInt(valid[age + 1].twoDigitsBottom[0], 10);
        const pu = parseInt(valid[age + 1].twoDigitsBottom[1], 10);
        tTrans2[pt][t] += 1;
        uTrans2[pu][u] += 1;
      }
    });
    const latestT2 = parseInt(valid[0].twoDigitsBottom[0], 10);
    const latestU2 = parseInt(valid[0].twoDigitsBottom[1], 10);
    const tDenom2 = Math.max(1, tTrans2[latestT2].reduce((a, b) => a + b, 0));
    const uDenom2 = Math.max(1, uTrans2[latestU2].reduce((a, b) => a + b, 0));
    const prevTopSet = new Set(
      (valid[0].twoDigitsTop || "").split("").map((ch) => parseInt(ch, 10)).filter((x) => !Number.isNaN(x))
    );
    const recent10Bottom2 = new Set(valid.slice(0, 10).map((d) => d.twoDigitsBottom));
    const tScore2 = new Array(10).fill(0);
    const uScore2 = new Array(10).fill(0);
    for (let d = 0; d <= 9; d++) {
      tScore2[d] = all4Cnt20[d] * 1.8 + tTrans2[latestT2][d] / tDenom2 * 90 + tCnt35[d] * 1.5 + (prevTopSet.has(d) ? 4 : 0);
      uScore2[d] = all4Cnt20[d] * 1.8 + uTrans2[latestU2][d] / uDenom2 * 90 + uCnt35[d] * 1.5 + (prevTopSet.has(d) ? 4 : 0);
    }
    const pairs2 = [];
    for (let x = 0; x <= 9; x++) {
      for (let y = 0; y <= 9; y++) {
        let s = tScore2[x] + uScore2[y];
        if (x === y) s *= 0.72;
        if (recent10Bottom2.has(`${x}${y}`)) s *= 0.9;
        pairs2.push({ pair: `${x}${y}`, s });
      }
    }
    pairs2.sort((a, b) => b.s - a.s);
    return diversifyTwoDigitPairs(pairs2, 8, 2);
  }
  const tensLast = new Array(10).fill(n);
  const unitsLast = new Array(10).fill(n);
  const tensCnt15 = new Array(10).fill(0);
  const unitsCnt15 = new Array(10).fill(0);
  const overallLast = new Array(10).fill(n);
  valid.forEach((d, age) => {
    const t = parseInt(d.twoDigitsBottom[0], 10);
    const u = parseInt(d.twoDigitsBottom[1], 10);
    if (tensLast[t] === n) tensLast[t] = age;
    if (unitsLast[u] === n) unitsLast[u] = age;
    if (overallLast[t] === n) overallLast[t] = age;
    if (overallLast[u] === n) overallLast[u] = age;
    if (age < 15) {
      tensCnt15[t]++;
      unitsCnt15[u]++;
    }
  });
  const tTrans = Array.from({ length: 10 }, () => new Array(10).fill(0.4));
  const uTrans = Array.from({ length: 10 }, () => new Array(10).fill(0.4));
  for (let j = 0; j < Math.min(40, valid.length - 1); j++) {
    const ct = parseInt(valid[j].twoDigitsBottom[0], 10);
    const cu = parseInt(valid[j].twoDigitsBottom[1], 10);
    const pt = parseInt(valid[j + 1].twoDigitsBottom[0], 10);
    const pu = parseInt(valid[j + 1].twoDigitsBottom[1], 10);
    tTrans[pt][ct] += 1;
    uTrans[pu][cu] += 1;
  }
  const latestT = parseInt(valid[0].twoDigitsBottom[0], 10);
  const latestU = parseInt(valid[0].twoDigitsBottom[1], 10);
  const tDenom = Math.max(1, tTrans[latestT].reduce((a, b) => a + b, 0));
  const uDenom = Math.max(1, uTrans[latestU].reduce((a, b) => a + b, 0));
  const recent10Bottom = new Set(valid.slice(0, 10).map((d) => d.twoDigitsBottom));
  const tScore = new Array(10).fill(0);
  const uScore = new Array(10).fill(0);
  for (let d = 0; d <= 9; d++) {
    const tWarm = Math.max(0, 18 - Math.abs(tensCnt15[d] - 1.5) * 4);
    const uWarm = Math.max(0, 18 - Math.abs(unitsCnt15[d] - 1.5) * 4);
    const tM = tTrans[latestT][d] / tDenom * 110;
    const uM = uTrans[latestU][d] / uDenom * 110;
    const oBonus = overallLast[d] >= 2 && overallLast[d] <= 5 ? 16 : overallLast[d] <= 1 ? 6 : 4;
    tScore[d] = positionalGapCurve(tensLast[d]) + tWarm + tM + oBonus;
    uScore[d] = positionalGapCurve(unitsLast[d]) + uWarm + uM + oBonus;
  }
  const pairs = [];
  for (let x = 0; x <= 9; x++) {
    for (let y = 0; y <= 9; y++) {
      let s = tScore[x] + uScore[y];
      if (x === y) s *= 0.72;
      if (recent10Bottom.has(`${x}${y}`)) s *= 0.9;
      pairs.push({ pair: `${x}${y}`, s });
    }
  }
  pairs.sort((a, b) => b.s - a.s);
  return pairs.slice(0, 8).map((p) => p.pair);
}
function runV3CoreEngine(drawsDescending, targetDay, lotteryType = "lao", avoidMain3D) {
  const total = drawsDescending.length;
  const counts3D = new Array(10).fill(0);
  const counts20 = new Array(10).fill(0);
  const lastSeen3D = new Array(10).fill(total);
  const hLastSeen = new Array(10).fill(total);
  const tLastSeen = new Array(10).fill(total);
  const uLastSeen = new Array(10).fill(total);
  const kLastSeen = new Array(10).fill(total);
  const dayCnt3D = new Array(10).fill(0);
  let dayTotal = 0;
  drawsDescending.forEach((d, age) => {
    const t3 = (d.threeDigitsTop || d.fourDigits.slice(-3)).padStart(3, "0");
    const h = parseInt(t3[0], 10);
    const t = parseInt(t3[1], 10);
    const u = parseInt(t3[2], 10);
    if (hLastSeen[h] === total) hLastSeen[h] = age;
    if (tLastSeen[t] === total) tLastSeen[t] = age;
    if (uLastSeen[u] === total) uLastSeen[u] = age;
    if (!d.isPartial && /^\d{4}$/.test(d.fourDigits)) {
      const k = parseInt(d.fourDigits[0], 10);
      if (kLastSeen[k] === total) kLastSeen[k] = age;
    }
    [h, t, u].forEach((dig) => {
      counts3D[dig]++;
      if (age < 20) counts20[dig]++;
      if (lastSeen3D[dig] === total) lastSeen3D[dig] = age;
    });
    if (d.dayOfWeek === targetDay) {
      dayTotal++;
      [h, t, u].forEach((dig) => {
        dayCnt3D[dig]++;
      });
    }
  });
  const trans = Array.from({ length: 10 }, () => new Array(10).fill(0.5));
  const tDenom = new Array(10).fill(5);
  for (let j = 0; j < Math.min(40, drawsDescending.length - 1); j++) {
    const curSet = Array.from(
      new Set(drawsDescending[j].threeDigitsTop.padStart(3, "0").split("").map(Number))
    );
    const prevSet = Array.from(
      new Set(drawsDescending[j + 1].threeDigitsTop.padStart(3, "0").split("").map(Number))
    );
    prevSet.forEach((pd) => {
      tDenom[pd] += 3;
      curSet.forEach((cd) => {
        trans[pd][cd] += 1;
      });
    });
  }
  const prev3 = (drawsDescending[0]?.threeDigitsTop || "900").padStart(3, "0").split("").map(Number);
  const compositeScores = new Array(10).fill(0);
  for (let d = 0; d <= 9; d++) {
    const sDue = threeDigitGapCurve(lastSeen3D[d]);
    const sWarm20 = Math.max(0, 22 - Math.abs(counts20[d] - 6) * 3.2);
    const dayExpected = dayTotal * 3 / 10;
    const sDayDue = dayTotal > 0 ? Math.max(0, (dayExpected - dayCnt3D[d]) / Math.max(1, dayExpected)) * 8 : 4;
    let mAvg = 0;
    prev3.forEach((pd) => {
      mAvg += trans[pd][d] / tDenom[pd];
    });
    mAvg /= Math.max(1, prev3.length);
    const sMarkov = Math.min(22, mAvg * 140);
    compositeScores[d] = Math.round(Math.min(99, sDue + sWarm20 + sDayDue + sMarkov) * 10) / 10;
  }
  const rankedDigits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].sort(
    (a, b) => compositeScores[b] - compositeScores[a]
  );
  const hundredScores = new Array(10).fill(0);
  const tenScores = new Array(10).fill(0);
  const unitScores = new Array(10).fill(0);
  const thousandScores = new Array(10).fill(0);
  for (let d = 0; d <= 9; d++) {
    hundredScores[d] = Math.round((compositeScores[d] * 0.72 + positionalGapCurve(hLastSeen[d]) * 0.6) * 10) / 10;
    tenScores[d] = Math.round((compositeScores[d] * 0.72 + positionalGapCurve(tLastSeen[d]) * 0.6) * 10) / 10;
    unitScores[d] = Math.round((compositeScores[d] * 0.72 + positionalGapCurve(uLastSeen[d]) * 0.6) * 10) / 10;
    thousandScores[d] = Math.round((compositeScores[d] * 0.72 + positionalGapCurve(kLastSeen[d]) * 0.6) * 10) / 10;
  }
  const core7 = rankedDigits.slice(0, 7);
  const cands = [];
  for (const a of core7) {
    for (const b of core7) {
      if (b === a) continue;
      for (const c of core7) {
        if (c === a || c === b) continue;
        const sum = a + b + c;
        if (sum < 8 || sum > 21) continue;
        let sc = hundredScores[a] + tenScores[b] + unitScores[c];
        const oddCount = a % 2 + b % 2 + c % 2;
        if (oddCount === 0 || oddCount === 3) sc *= 0.92;
        if (avoidMain3D && `${a}${b}${c}` === avoidMain3D) sc *= 0.88;
        cands.push({ code: `${a}${b}${c}`, score: sc, sig: [a, b, c].sort().join(""), h: a, t: b, u: c });
      }
    }
  }
  cands.sort((x, y) => y.score - x.score);
  const seenSig = /* @__PURE__ */ new Set();
  const coreSets13 = [];
  for (const cd of cands) {
    if (coreSets13.length >= 13) break;
    if (!seenSig.has(cd.sig)) {
      seenSig.add(cd.sig);
      coreSets13.push(cd.code);
    }
  }
  const bestCand = cands[0] || {
    h: rankedDigits[0],
    t: rankedDigits[1],
    u: rankedDigits[2],
    code: `${rankedDigits[0]}${rankedDigits[1]}${rankedDigits[2]}`
  };
  const hDigit = bestCand.h;
  const tDigit = bestCand.t;
  const uDigit = bestCand.u;
  const main3D = coreSets13[0] || bestCand.code;
  const bestThousandsOrder = [...rankedDigits.slice(0, 6)].sort(
    (a, b) => thousandScores[b] - thousandScores[a]
  );
  const kDigit = bestThousandsOrder.find((d) => d !== hDigit) ?? bestThousandsOrder[0];
  const main4D = `${kDigit}${main3D}`;
  const d0 = rankedDigits[0];
  const d1 = rankedDigits[1];
  const d2 = rankedDigits[2];
  const doubleCandidates = [
    `${d0}${d1}${d1}`,
    `${d1}${d0}${d0}`,
    `${d0}${d0}${d1}`,
    `${d0}${d2}${d2}`
  ];
  const doubleShieldSets = [];
  for (const dc of doubleCandidates) {
    if (doubleShieldSets.length >= 2) break;
    if (!coreSets13.includes(dc) && !doubleShieldSets.includes(dc)) {
      doubleShieldSets.push(dc);
    }
  }
  const all15Sets = [...coreSets13, ...doubleShieldSets].slice(0, 15);
  const validTop2 = drawsDescending.filter((d) => /^\d{2}$/.test(d.twoDigitsTop));
  const topTTrans = Array.from({ length: 10 }, () => new Array(10).fill(0.4));
  const topUTrans = Array.from({ length: 10 }, () => new Array(10).fill(0.4));
  const topCross = Array.from({ length: 10 }, () => new Array(10).fill(0.2));
  for (let j = 0; j < Math.min(45, validTop2.length - 1); j++) {
    const ct = parseInt(validTop2[j].twoDigitsTop[0], 10);
    const cu = parseInt(validTop2[j].twoDigitsTop[1], 10);
    const pt = parseInt(validTop2[j + 1].twoDigitsTop[0], 10);
    const pu = parseInt(validTop2[j + 1].twoDigitsTop[1], 10);
    topTTrans[pt][ct] += 1;
    topUTrans[pu][cu] += 1;
    topCross[ct][cu] += 1;
  }
  const latestTopT = validTop2.length > 0 ? parseInt(validTop2[0].twoDigitsTop[0], 10) : 0;
  const latestTopU = validTop2.length > 0 ? parseInt(validTop2[0].twoDigitsTop[1], 10) : 0;
  const topTDenom = Math.max(1, topTTrans[latestTopT].reduce((a, b) => a + b, 0));
  const topUDenom = Math.max(1, topUTrans[latestTopU].reduce((a, b) => a + b, 0));
  const recent8Top = new Set(validTop2.slice(0, 8).map((d) => d.twoDigitsTop));
  const pairTopScores = [];
  for (let x = 0; x <= 9; x++) {
    for (let y = 0; y <= 9; y++) {
      const mTopT = topTTrans[latestTopT][x] / topTDenom * 60;
      const mTopU = topUTrans[latestTopU][y] / topUDenom * 60;
      const crossBonus = topCross[x][y] * 2;
      let sTop = lotteryType === "lao" ? positionalGapCurveSmooth(tLastSeen[x]) * 1.1 + positionalGapCurveSmooth(uLastSeen[y]) * 1.1 + 0.35 * (tenScores[x] + unitScores[y]) + mTopT + mTopU + crossBonus : tenScores[x] + unitScores[y] + mTopT + mTopU + crossBonus;
      if (x === y) sTop *= 0.72;
      if (recent8Top.has(`${x}${y}`)) sTop *= 0.95;
      pairTopScores.push({ pair: `${x}${y}`, s: sTop });
    }
  }
  pairTopScores.sort((a, b) => b.s - a.s);
  const top2PairsRanked = lotteryType === "hanoi" || lotteryType === "lao" ? diversifyTwoDigitPairs(pairTopScores, 8, 2) : pairTopScores.slice(0, 8).map((p) => p.pair);
  const bottom2PairsRanked = computeDedicatedBottomPairs(drawsDescending, lotteryType);
  const supporting4D = Array.from(
    /* @__PURE__ */ new Set([
      main4D,
      `${hDigit}${kDigit}${tDigit}${uDigit}`,
      `${d2}${main3D}`,
      `${kDigit}${coreSets13[1] || main3D}`,
      `${d1}${coreSets13[2] || main3D}`
    ])
  ).slice(1, 5);
  const core6 = rankedDigits.slice(0, 6);
  const w6_4DSets = [main4D];
  for (let i = 0; i < core6.length && w6_4DSets.length < 15; i++) {
    for (let j = i + 1; j < core6.length && w6_4DSets.length < 15; j++) {
      for (let k = j + 1; k < core6.length && w6_4DSets.length < 15; k++) {
        for (let m = k + 1; m < core6.length && w6_4DSets.length < 15; m++) {
          const code4 = `${core6[i]}${core6[j]}${core6[k]}${core6[m]}`;
          if (!w6_4DSets.includes(code4)) w6_4DSets.push(code4);
        }
      }
    }
  }
  return {
    compositeScores,
    hundredScores,
    tenScores,
    unitScores,
    thousandScores,
    rankedDigits,
    lastSeen3D,
    hLastSeen,
    tLastSeen,
    uLastSeen,
    kLastSeen,
    main3D,
    main4D,
    hDigit,
    tDigit,
    uDigit,
    kDigit,
    coreSets13,
    doubleShieldSets,
    all15Sets,
    top2PairsRanked,
    bottom2PairsRanked,
    supporting4D,
    w6_4DSets
  };
}
function runWalkForwardBacktest(drawsDescending, lotteryType = "lao") {
  const maxTest = Math.max(0, Math.min(35, drawsDescending.length - 12));
  let run2Hits = 0;
  let run3Hits = 0;
  let twoTop5Hits = 0;
  let twoTop8Hits = 0;
  let twoBot4Hits = 0;
  let twoBot8Hits = 0;
  let last12Bot8Hits = 0;
  let botSampleCount = 0;
  let last12BotCount = 0;
  let toad15Hits = 0;
  let last12Toad15Hits = 0;
  let direct15Hits = 0;
  const recentAudits = [];
  let prevPredictedMain3D = null;
  for (let i = maxTest - 1; i >= 0; i--) {
    const target = drawsDescending[i];
    const past = drawsDescending.slice(i + 1);
    const v5 = runV3CoreEngine(past, target.dayOfWeek, lotteryType, prevPredictedMain3D);
    prevPredictedMain3D = v5.main3D;
    const act3 = target.threeDigitsTop.padStart(3, "0");
    const actDigits = act3.split("").map(Number);
    const actSig = act3.split("").sort().join("");
    const run2 = v5.rankedDigits.slice(0, 2);
    const run3 = v5.rankedDigits.slice(0, 3);
    const hitRun2 = run2.some((r) => actDigits.includes(r));
    const hitRun3 = run3.some((r) => actDigits.includes(r));
    const hit2Top5 = v5.top2PairsRanked.slice(0, 5).includes(target.twoDigitsTop);
    const hit2Top8 = v5.top2PairsRanked.slice(0, 8).includes(target.twoDigitsTop);
    const hit15Direct = v5.all15Sets.includes(act3);
    const hit15Toad = v5.all15Sets.some((s) => s.split("").sort().join("") === actSig);
    if (hitRun2) run2Hits++;
    if (hitRun3) run3Hits++;
    if (hit2Top5) twoTop5Hits++;
    if (hit2Top8) twoTop8Hits++;
    if (hit15Toad) {
      toad15Hits++;
      if (i < 12) last12Toad15Hits++;
    }
    if (hit15Direct) direct15Hits++;
    if (/^\d{2}$/.test(target.twoDigitsBottom)) {
      botSampleCount++;
      if (i < 12) last12BotCount++;
      if (v5.bottom2PairsRanked.slice(0, 4).includes(target.twoDigitsBottom)) {
        twoBot4Hits++;
      }
      if (v5.bottom2PairsRanked.slice(0, 8).includes(target.twoDigitsBottom)) {
        twoBot8Hits++;
        if (i < 12) last12Bot8Hits++;
      }
    }
    if (i < 6) {
      recentAudits.unshift({
        drawDate: target.drawDate,
        drawDateThai: target.drawDateThai,
        actual3D: act3,
        actual2Top: target.twoDigitsTop,
        predictedRun2: run2.map(String),
        predictedTop5: v5.top2PairsRanked.slice(0, 5),
        predictedMain3D: v5.main3D,
        hitRun2,
        hitRun3,
        hit2Top5,
        hit15Toad,
        hit15Direct
      });
    }
  }
  const pct = (hits, total) => total > 0 ? Math.round(hits / total * 1e3) / 10 : 0;
  const last12N = Math.min(12, maxTest);
  return {
    latestPredictedMain3D: prevPredictedMain3D,
    engineVersion: "V6.1 Dual-Regime (Anti-Stale 3D Lock + Flow/Rebound 2D Diversified Matrix)",
    testedDraws: maxTest,
    run2Hits,
    run2Rate: pct(run2Hits, maxTest),
    run3Hits,
    run3Rate: pct(run3Hits, maxTest),
    twoTop5Hits,
    twoTop5Rate: pct(twoTop5Hits, maxTest),
    twoTop8Hits,
    twoTop8Rate: pct(twoTop8Hits, maxTest),
    twoBot4Hits,
    twoBot4Rate: pct(twoBot4Hits, Math.max(1, botSampleCount)),
    twoBot8Hits,
    twoBot8Rate: pct(twoBot8Hits, Math.max(1, botSampleCount)),
    last12Bot8Hits,
    last12Bot8Rate: pct(last12Bot8Hits, Math.max(1, last12BotCount)),
    toad15Hits,
    toad15Rate: pct(toad15Hits, maxTest),
    last12Toad15Hits,
    last12Toad15Rate: pct(last12Toad15Hits, Math.max(1, last12N)),
    direct15Hits,
    direct15Rate: pct(direct15Hits, maxTest),
    v2BaselineRun2Rate: 36.7,
    recentAudits
  };
}
function singleDigit19DoorGapCurve(g) {
  if (g === 0) return 2;
  if (g === 1) return 10;
  if (g === 2) return 26;
  if (g === 3) return 45;
  if (g === 4) return 48;
  if (g === 5) return 46;
  if (g === 6) return 16;
  return Math.max(0, 10 - (g - 6) * 4);
}
function scoreSingleDigit19DoorHanoiFlow(drawsDescending, targetDay) {
  const total = drawsDescending.length;
  const lastSeen4Pos = new Array(10).fill(total);
  const countLast10 = new Array(10).fill(0);
  const countLast20 = new Array(10).fill(0);
  const countLast25 = new Array(10).fill(0);
  const dayCount = new Array(10).fill(0);
  let dayTotal = 0;
  drawsDescending.forEach((d, age) => {
    const top2 = /^\d{2}$/.test(d.twoDigitsTop) ? d.twoDigitsTop : (d.threeDigitsTop || "").slice(-2);
    const bot2 = /^\d{2}$/.test(d.twoDigitsBottom) ? d.twoDigitsBottom : "";
    const fourPos = `${top2}${bot2}`;
    const seenThisDraw = /* @__PURE__ */ new Set();
    for (let k = 0; k < fourPos.length; k++) {
      const dg = parseInt(fourPos[k], 10);
      if (Number.isNaN(dg)) continue;
      if (age < 10) countLast10[dg]++;
      if (age < 20) countLast20[dg]++;
      if (age < 25) countLast25[dg]++;
      if (lastSeen4Pos[dg] === total) lastSeen4Pos[dg] = age;
      seenThisDraw.add(dg);
    }
    if (d.dayOfWeek === targetDay) {
      dayTotal++;
      seenThisDraw.forEach((dg) => {
        dayCount[dg]++;
      });
    }
  });
  const minC20 = Math.min(...countLast20);
  const maxC20 = Math.max(minC20 + 1, ...countLast20);
  const trans = Array.from({ length: 10 }, () => new Array(10).fill(0.5));
  const denom = new Array(10).fill(5);
  for (let j = 0; j < Math.min(35, drawsDescending.length - 1); j++) {
    const curDigits = `${drawsDescending[j].twoDigitsTop}${drawsDescending[j].twoDigitsBottom}`.split("").map(Number).filter((x) => !Number.isNaN(x));
    const prevDigits = `${drawsDescending[j + 1].twoDigitsTop}${drawsDescending[j + 1].twoDigitsBottom}`.split("").map(Number).filter((x) => !Number.isNaN(x));
    for (const p of new Set(prevDigits)) {
      denom[p] += 4;
      for (const c of new Set(curDigits)) trans[p][c] += 1;
    }
  }
  const latest4 = `${drawsDescending[0]?.twoDigitsTop || ""}${drawsDescending[0]?.twoDigitsBottom || ""}`.split("").map(Number).filter((x) => !Number.isNaN(x));
  const prevTopDigits = (drawsDescending[0]?.twoDigitsTop || "").split("").map(Number).filter((x) => !Number.isNaN(x));
  const prev3Digits = (drawsDescending[0]?.threeDigitsTop || "").split("").map(Number).filter((x) => !Number.isNaN(x));
  return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((dg) => {
    const gap = lastSeen4Pos[dg];
    const sPrevTop = prevTopDigits.includes(dg) ? 22 : prev3Digits.includes(dg) ? 8 : 0;
    const sHot20 = (countLast20[dg] - minC20) / (maxC20 - minC20) * 26;
    let mAvg = 0;
    latest4.forEach((p) => {
      mAvg += trans[p][dg] / denom[p];
    });
    mAvg /= Math.max(1, latest4.length);
    const sMarkov = Math.min(26, mAvg * 46);
    const gAdj = gap === 0 ? 12 : gap === 2 ? 6 : gap === 3 ? 6 : gap === 4 ? 0 : gap === 5 ? -14 : gap >= 6 ? -8 : 3;
    const dExpected = dayTotal * 4 / 10;
    const rawDay = dayTotal > 0 ? Math.max(0, (dExpected - dayCount[dg]) / Math.max(1, dExpected)) * 6 : 3;
    const dayReliability = Math.min(1, dayTotal / 6);
    const sDay = dayReliability * rawDay + (1 - dayReliability) * 3;
    const score = Math.round(Math.max(1, Math.min(99, 20 + sPrevTop + sHot20 + sMarkov + gAdj + sDay)) * 10) / 10;
    return {
      digit: dg,
      score,
      dueGap4Pos: gap,
      countLast10: countLast10[dg],
      countLast25: countLast25[dg],
      dayCount: dayCount[dg],
      missStreak: 0,
      isDeadZone: gap >= 5
    };
  }).sort((a, b) => b.score - a.score || b.countLast25 - a.countLast25 || a.dueGap4Pos - b.dueGap4Pos);
}
function scoreSingleDigit19DoorV5(drawsDescending, targetDay, missStreakMap) {
  const total = drawsDescending.length;
  const lastSeen4Pos = new Array(10).fill(total);
  const countLast10 = new Array(10).fill(0);
  const countLast25 = new Array(10).fill(0);
  const dayCount = new Array(10).fill(0);
  let dayTotal = 0;
  drawsDescending.forEach((d, age) => {
    const top2 = /^\d{2}$/.test(d.twoDigitsTop) ? d.twoDigitsTop : (d.threeDigitsTop || "").slice(-2);
    const bot2 = /^\d{2}$/.test(d.twoDigitsBottom) ? d.twoDigitsBottom : "";
    const fourPos = `${top2}${bot2}`;
    const seenThisDraw = /* @__PURE__ */ new Set();
    for (let k = 0; k < fourPos.length; k++) {
      const dg = parseInt(fourPos[k], 10);
      if (Number.isNaN(dg)) continue;
      if (age < 10) countLast10[dg]++;
      if (age < 25) countLast25[dg]++;
      if (lastSeen4Pos[dg] === total) lastSeen4Pos[dg] = age;
      seenThisDraw.add(dg);
    }
    if (d.dayOfWeek === targetDay) {
      dayTotal++;
      seenThisDraw.forEach((dg) => {
        dayCount[dg]++;
      });
    }
  });
  const minC10 = Math.min(...countLast10);
  const maxC10 = Math.max(minC10 + 1, ...countLast10);
  const trans = Array.from({ length: 10 }, () => new Array(10).fill(0.5));
  const denom = new Array(10).fill(5);
  for (let j = 0; j < Math.min(35, drawsDescending.length - 1); j++) {
    const curDigits = `${drawsDescending[j].twoDigitsTop}${drawsDescending[j].twoDigitsBottom}`.split("").map(Number).filter((x) => !Number.isNaN(x));
    const prevDigits = `${drawsDescending[j + 1].twoDigitsTop}${drawsDescending[j + 1].twoDigitsBottom}`.split("").map(Number).filter((x) => !Number.isNaN(x));
    for (const p of new Set(prevDigits)) {
      denom[p] += 4;
      for (const c of new Set(curDigits)) trans[p][c] += 1;
    }
  }
  const latest4 = `${drawsDescending[0]?.twoDigitsTop || ""}${drawsDescending[0]?.twoDigitsBottom || ""}`.split("").map(Number).filter((x) => !Number.isNaN(x));
  return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((dg) => {
    const gap = lastSeen4Pos[dg];
    const isDeadZone = gap >= 6;
    const sGap = singleDigit19DoorGapCurve(gap);
    const deadPenalty = isDeadZone ? 18 : countLast25[dg] <= 4 ? 10 : 0;
    const sCold10 = isDeadZone ? 6 : (maxC10 - countLast10[dg]) / (maxC10 - minC10) * 20;
    let mAvg = 0;
    latest4.forEach((p) => {
      mAvg += trans[p][dg] / denom[p];
    });
    mAvg /= Math.max(1, latest4.length);
    const sMarkov = Math.min(14, mAvg * 26);
    const dExpected = dayTotal * 4 / 10;
    const rawDay = dayTotal > 0 ? Math.max(0, (dExpected - dayCount[dg]) / Math.max(1, dExpected)) * 8 : 4;
    const dayReliability = Math.min(1, dayTotal / 6);
    const sDay = dayReliability * rawDay + (1 - dayReliability) * 4;
    const overhotPenalty = countLast10[dg] >= 5 ? 2 : 0;
    const missStreak = missStreakMap.get(dg) || 0;
    const cooldown = missStreak === 0 ? 0 : missStreak === 1 ? 10 : missStreak === 2 ? 22 : 34;
    const score = Math.round(
      Math.max(1, Math.min(99, sGap + sCold10 + sMarkov + sDay - deadPenalty - overhotPenalty - cooldown)) * 10
    ) / 10;
    return {
      digit: dg,
      score,
      dueGap4Pos: gap,
      countLast10: countLast10[dg],
      countLast25: countLast25[dg],
      dayCount: dayCount[dg],
      missStreak,
      isDeadZone
    };
  }).sort((a, b) => b.score - a.score || b.dueGap4Pos - a.dueGap4Pos || a.missStreak - b.missStreak);
}
function classify19DoorSignalGate(gap, score, missStreak, countLast10 = 0, lotteryType = "lao") {
  if (lotteryType === "hanoi") {
    if (countLast10 >= 6 || gap === 5) return "SKIP";
    if (countLast10 <= 4 && score >= 62) return "PLAY";
    if (countLast10 <= 5 && score >= 52) return "LIGHT";
    return "SKIP";
  }
  if (countLast10 >= 5) return "SKIP";
  if (gap >= 3 && gap <= 4 && score >= 61 && missStreak <= 1) return "PLAY";
  if (gap >= 3 && gap <= 5 && score >= 52 && missStreak <= 2) return "LIGHT";
  return "SKIP";
}
function computeSingleDigit19DoorReport(drawsDescending, targetDay, targetDayThai, lotteryType = "lao") {
  const BET_PER_DRAW = 40;
  const PAYOUT_PER_HIT = 100;
  const RANDOM_BASELINE = 34.4;
  const BREAKEVEN_RATE = 40;
  const STANDARD_TARGET = 45;
  const isHanoiFlow = lotteryType === "hanoi";
  const validIndices = [];
  for (let i = 0; i < drawsDescending.length && validIndices.length < 35; i++) {
    const d = drawsDescending[i];
    if (!/^\d{2}$/.test(d.twoDigitsTop) || !/^\d{2}$/.test(d.twoDigitsBottom)) continue;
    if (drawsDescending.length - (i + 1) < 10) break;
    validIndices.push(i);
  }
  let hitDraws = 0;
  let doubleHitDraws = 0;
  let totalHitCount = 0;
  let gatedTestedDraws = 0;
  let gatedHitDraws = 0;
  const recentAudits = [];
  const missStreakMap = /* @__PURE__ */ new Map();
  let consecutivePlayMisses = 0;
  let cbActive = false;
  let shadowHitsSinceTrip = 0;
  let trippedOnDrawDate;
  let trippedOnDrawDateThai;
  const playHistoryChrono = [];
  for (let idx = validIndices.length - 1; idx >= 0; idx--) {
    const i = validIndices[idx];
    const target = drawsDescending[i];
    const past = drawsDescending.slice(i + 1);
    const ranked = isHanoiFlow ? scoreSingleDigit19DoorHanoiFlow(past, target.dayOfWeek) : scoreSingleDigit19DoorV5(past, target.dayOfWeek, missStreakMap);
    const pick = ranked[0];
    const backup = ranked[1] || ranked[0];
    const pStr = String(pick.digit);
    const bStr = String(backup.digit);
    const signalGate = classify19DoorSignalGate(
      pick.dueGap4Pos,
      pick.score,
      pick.missStreak,
      pick.countLast10,
      lotteryType
    );
    const circuitBreakerBlocked = cbActive;
    const effectiveSignalGate = cbActive ? "COOL_DOWN" : signalGate;
    const hitTop = target.twoDigitsTop.includes(pStr);
    const hitBottom = target.twoDigitsBottom.includes(pStr);
    const hitCount = (hitTop ? 1 : 0) + (hitBottom ? 1 : 0);
    const hitDual = hitCount > 0 || target.twoDigitsTop.includes(bStr) || target.twoDigitsBottom.includes(bStr);
    const payoutBaht = hitCount * PAYOUT_PER_HIT;
    const netBaht = payoutBaht - BET_PER_DRAW;
    if (hitCount > 0) {
      hitDraws++;
      missStreakMap.set(pick.digit, 0);
    } else {
      missStreakMap.set(pick.digit, (missStreakMap.get(pick.digit) || 0) + 1);
    }
    if (hitCount === 2) doubleHitDraws++;
    totalHitCount += hitCount;
    if (signalGate === "PLAY") {
      gatedTestedDraws++;
      if (hitCount > 0) gatedHitDraws++;
      playHistoryChrono.push({
        drawDate: target.drawDate,
        drawDateThai: target.drawDateThai,
        predictedDigit: pStr,
        hitCount,
        actual2Top: target.twoDigitsTop,
        actual2Bottom: target.twoDigitsBottom
      });
      if (hitCount > 0) {
        consecutivePlayMisses = 0;
        cbActive = false;
        shadowHitsSinceTrip = 0;
        trippedOnDrawDate = void 0;
        trippedOnDrawDateThai = void 0;
      } else {
        consecutivePlayMisses++;
        if (consecutivePlayMisses >= 2 && !cbActive) {
          cbActive = true;
          shadowHitsSinceTrip = 0;
          trippedOnDrawDate = target.drawDate;
          trippedOnDrawDateThai = target.drawDateThai;
        }
      }
    }
    recentAudits.unshift({
      drawDate: target.drawDate,
      drawDateThai: target.drawDateThai,
      actual2Top: target.twoDigitsTop,
      actual2Bottom: target.twoDigitsBottom,
      predictedDigit: pStr,
      backupDigit: bStr,
      dueGapBeforeDraw: pick.dueGap4Pos,
      edgeScore: pick.score,
      signalGate,
      effectiveSignalGate,
      circuitBreakerBlocked,
      hitTop,
      hitBottom,
      hitDual,
      hitCount,
      payoutBaht,
      netBaht
    });
  }
  const testedDraws = recentAudits.length;
  const hitRatePercent = testedDraws > 0 ? Math.round(hitDraws / testedDraws * 1e3) / 10 : 0;
  const last12Slice = recentAudits.slice(0, 12);
  const last12Tested = last12Slice.length;
  const last12HitDraws = last12Slice.filter((r) => r.hitCount > 0).length;
  const last12HitRatePercent = last12Tested > 0 ? Math.round(last12HitDraws / last12Tested * 1e3) / 10 : 0;
  const last12DualHitDraws = last12Slice.filter((r) => r.hitDual).length;
  const last12DualRatePercent = last12Tested > 0 ? Math.round(last12DualHitDraws / last12Tested * 1e3) / 10 : 0;
  let curMiss = 0;
  let maxMissStreak = 0;
  for (let k = recentAudits.length - 1; k >= 0; k--) {
    if (recentAudits[k].hitCount > 0) {
      curMiss = 0;
    } else {
      curMiss++;
      maxMissStreak = Math.max(maxMissStreak, curMiss);
    }
  }
  const gatedHitRatePercent = gatedTestedDraws > 0 ? Math.round(gatedHitDraws / gatedTestedDraws * 1e3) / 10 : hitRatePercent;
  const simulatedTotalCost = testedDraws * BET_PER_DRAW;
  const simulatedTotalPayout = totalHitCount * PAYOUT_PER_HIT;
  const simulatedNetProfit = simulatedTotalPayout - simulatedTotalCost;
  const simulatedRoiPercent = simulatedTotalCost > 0 ? Math.round(simulatedNetProfit / simulatedTotalCost * 1e3) / 10 : 0;
  const lastPlayDraws = playHistoryChrono.slice(-4).reverse();
  const circuitBreaker = {
    isActive: cbActive,
    consecutivePlayMisses,
    missThreshold: 2,
    shadowHitsSinceTrip,
    unlockTargetHits: 1,
    trippedOnDrawDate,
    trippedOnDrawDateThai,
    lastPlayDraws,
    statusText: cbActive ? `Circuit Breaker \u0E17\u0E33\u0E07\u0E32\u0E19: \u0E2A\u0E16\u0E32\u0E19\u0E30 PLAY \u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E19 ${consecutivePlayMisses} \u0E23\u0E2D\u0E1A \u2014 \u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27 \u0E41\u0E25\u0E30\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E1C\u0E25\u0E40\u0E1A\u0E37\u0E49\u0E2D\u0E07\u0E2B\u0E25\u0E31\u0E07\u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E23\u0E2D\u0E1A PLAY \u0E08\u0E30\u0E40\u0E02\u0E49\u0E32\u0E40\u0E1B\u0E49\u0E32\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 1 \u0E23\u0E2D\u0E1A` : consecutivePlayMisses === 1 ? "\u0E40\u0E1D\u0E49\u0E32\u0E23\u0E30\u0E27\u0E31\u0E07 Circuit Breaker: \u0E2A\u0E16\u0E32\u0E19\u0E30 PLAY \u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E2B\u0E25\u0E38\u0E14 1 \u0E23\u0E2D\u0E1A (\u0E2B\u0E32\u0E01\u0E2B\u0E25\u0E38\u0E14\u0E2D\u0E35\u0E01 1 \u0E23\u0E2D\u0E1A\u0E08\u0E30\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48 COOL-DOWN)" : "\u0E1B\u0E01\u0E15\u0E34: \u0E2A\u0E16\u0E32\u0E19\u0E30 PLAY \u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E01\u0E32\u0E23\u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E19 2 \u0E23\u0E2D\u0E1A"
  };
  const upcomingRankedRaw = isHanoiFlow ? scoreSingleDigit19DoorHanoiFlow(drawsDescending, targetDay) : scoreSingleDigit19DoorV5(drawsDescending, targetDay, missStreakMap);
  const allRanked = upcomingRankedRaw.map((row) => {
    const passesBacktest = hitRatePercent >= STANDARD_TARGET || gatedHitRatePercent >= STANDARD_TARGET;
    const gate = classify19DoorSignalGate(
      row.dueGap4Pos,
      row.score,
      row.missStreak,
      row.countLast10,
      lotteryType
    );
    const passesSignal = !cbActive && gate !== "SKIP" && !row.isDeadZone;
    const passesFilter = !cbActive && passesBacktest && gate === "PLAY";
    const tierLabel = !cbActive && passesBacktest && gate === "PLAY" && row.score >= 70 ? "SUPER_PASS" : passesSignal ? "PASS_STANDARD" : "WATCH";
    const deadTag = isHanoiFlow ? row.dueGap4Pos === 5 ? " \u2022 \u26A0\uFE0F \u0E42\u0E0B\u0E19\u0E2B\u0E25\u0E38\u0E21 Gap 5 (\u0E2E\u0E32\u0E19\u0E2D\u0E22\u0E40\u0E02\u0E49\u0E32 19.4%)" : row.isDeadZone ? " \u2022 \u26A0\uFE0F \u0E40\u0E25\u0E02\u0E2B\u0E48\u0E32\u0E07\u0E44\u0E2B\u0E25 (Gap \u2265 6)" : "" : row.isDeadZone ? " \u2022 \u26A0\uFE0F \u0E07\u0E14\u0E44\u0E25\u0E48\u0E40\u0E25\u0E02\u0E15\u0E32\u0E22 (\u0E04\u0E49\u0E32\u0E07 \u2265 6 \u0E07\u0E27\u0E14)" : "";
    const hotLimit = isHanoiFlow ? 6 : 5;
    const hotTag = row.countLast10 >= hotLimit ? ` \u2022 \u{1F525} \u0E40\u0E25\u0E02\u0E23\u0E49\u0E2D\u0E19\u0E2D\u0E34\u0E48\u0E21\u0E15\u0E31\u0E27 (${row.countLast10}/10 \u0E07\u0E27\u0E14 \u2014 \u0E2A\u0E31\u0E0D\u0E0D\u0E32\u0E13 SKIP)` : "";
    const cooldownTag = row.missStreak > 0 ? ` \u2022 \u0E1E\u0E31\u0E01\u0E04\u0E39\u0E25\u0E14\u0E32\u0E27\u0E19\u0E4C (\u0E40\u0E1E\u0E34\u0E48\u0E07\u0E1E\u0E25\u0E32\u0E14 ${row.missStreak} \u0E07\u0E27\u0E14)` : "";
    return {
      digit: String(row.digit),
      score: row.score,
      dueGap4Pos: row.dueGap4Pos,
      countLast10: row.countLast10,
      dayCount: row.dayCount,
      missStreak: row.missStreak,
      isDeadZone: row.isDeadZone,
      passesFilter,
      tierLabel,
      reason: `\u0E04\u0E49\u0E32\u0E07 2 \u0E15\u0E31\u0E27\u0E1A\u0E19-\u0E25\u0E48\u0E32\u0E07 ${row.dueGap4Pos} \u0E07\u0E27\u0E14 \u2022 10 \u0E07\u0E27\u0E14\u0E2B\u0E25\u0E31\u0E07\u0E2D\u0E2D\u0E01 ${row.countLast10} \u0E04\u0E23\u0E31\u0E49\u0E07 \u2022 \u0E2A\u0E16\u0E34\u0E15\u0E34${targetDayThai}\u0E2D\u0E2D\u0E01 ${row.dayCount} \u0E04\u0E23\u0E31\u0E49\u0E07${deadTag}${hotTag}${cooldownTag}`
    };
  });
  const primaryPick = allRanked[0];
  const backupPick = allRanked[1] || allRanked[0];
  const primaryGate = classify19DoorSignalGate(
    primaryPick.dueGap4Pos,
    primaryPick.score,
    primaryPick.missStreak,
    primaryPick.countLast10,
    lotteryType
  );
  let signalAction;
  let signalActionLabel;
  let signalReason;
  const meetsLightFloor = hitRatePercent >= 35 || gatedHitRatePercent >= 35;
  if (cbActive) {
    signalAction = "COOL_DOWN";
    signalActionLabel = "\u23F8\uFE0F COOL-DOWN (\u0E1E\u0E31\u0E01\u0E14\u0E39\u0E40\u0E0A\u0E34\u0E07 - \u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E01\u0E31\u0E19 2 \u0E23\u0E2D\u0E1A)";
    const missedPlaySummary = lastPlayDraws.slice(0, 2).map((r) => `${r.drawDateThai} (\u0E27\u0E32\u0E07 ${r.predictedDigit} \u2022 \u0E2D\u0E2D\u0E01 ${r.actual2Top}/${r.actual2Bottom})`).join(", ");
    signalReason = `\u0E23\u0E30\u0E1A\u0E1A Circuit Breaker \u0E17\u0E33\u0E07\u0E32\u0E19\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34: \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E1B\u0E23\u0E30\u0E27\u0E31\u0E15\u0E34\u0E22\u0E49\u0E2D\u0E19\u0E2B\u0E25\u0E31\u0E07\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E23\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E2A\u0E31\u0E48\u0E07 PLAY \u0E1E\u0E1A\u0E27\u0E48\u0E32\u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E19\u0E04\u0E23\u0E1A ${consecutivePlayMisses} \u0E23\u0E2D\u0E1A (${missedPlaySummary}) \u0E08\u0E36\u0E07\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E23\u0E2D\u0E1A\u0E1B\u0E31\u0E08\u0E08\u0E38\u0E1A\u0E31\u0E19\u0E40\u0E1B\u0E47\u0E19 COOL-DOWN (\u0E1E\u0E31\u0E01\u0E14\u0E39\u0E40\u0E0A\u0E34\u0E07 - \u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E01\u0E31\u0E19 2 \u0E23\u0E2D\u0E1A) \u0E41\u0E25\u0E30\u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27 \u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E30\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E1C\u0E25\u0E41\u0E25\u0E49\u0E27\u0E23\u0E2D\u0E1A PLAY \u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E40\u0E02\u0E49\u0E32\u0E40\u0E1B\u0E49\u0E32\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 1 \u0E23\u0E2D\u0E1A \u0E08\u0E36\u0E07\u0E08\u0E30\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E43\u0E2B\u0E49\u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E41\u0E2A\u0E14\u0E07\u0E2A\u0E16\u0E32\u0E19\u0E30 PLAY \u0E44\u0E14\u0E49\u0E15\u0E32\u0E21\u0E1B\u0E01\u0E15\u0E34`;
  } else if (primaryGate === "PLAY" && (hitRatePercent >= STANDARD_TARGET || gatedHitRatePercent >= STANDARD_TARGET)) {
    signalAction = "BET_STANDARD";
    signalActionLabel = isHanoiFlow ? "\u{1F7E2} \u0E40\u0E25\u0E48\u0E19\u0E44\u0E14\u0E49\u0E15\u0E32\u0E21\u0E41\u0E1C\u0E19 (\u0E40\u0E02\u0E49\u0E32\u0E08\u0E31\u0E07\u0E2B\u0E27\u0E30 Flow-Momentum C10 \u2264 4)" : "\u{1F7E2} \u0E40\u0E25\u0E48\u0E19\u0E44\u0E14\u0E49\u0E15\u0E32\u0E21\u0E41\u0E1C\u0E19 (\u0E40\u0E02\u0E49\u0E32\u0E08\u0E31\u0E07\u0E2B\u0E27\u0E30 Sweet-Spot Gap 3\u20134)";
    signalReason = isHanoiFlow ? `\u0E40\u0E25\u0E02 ${primaryPick.digit} \u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E15\u0E23\u0E44\u0E2B\u0E25\u0E2E\u0E32\u0E19\u0E2D\u0E22 (\u0E04\u0E30\u0E41\u0E19\u0E19 ${primaryPick.score}/100, \u0E04\u0E27\u0E32\u0E21\u0E23\u0E49\u0E2D\u0E19 10 \u0E07\u0E27\u0E14 ${primaryPick.countLast10}/10 \u2264 4) \u0E41\u0E25\u0E30\u0E23\u0E2D\u0E1A PLAY \u0E22\u0E49\u0E2D\u0E19\u0E2B\u0E25\u0E31\u0E07\u0E40\u0E02\u0E49\u0E32 ${gatedHitRatePercent}% (${gatedHitDraws}/${gatedTestedDraws})` : `\u0E40\u0E25\u0E02 ${primaryPick.digit} \u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E42\u0E0B\u0E19\u0E17\u0E2D\u0E07 Gap 3\u20134 (${primaryPick.dueGap4Pos} \u0E07\u0E27\u0E14, \u0E04\u0E30\u0E41\u0E19\u0E19 ${primaryPick.score}/100, \u0E04\u0E27\u0E32\u0E21\u0E23\u0E49\u0E2D\u0E19 ${primaryPick.countLast10}/10) \u0E41\u0E25\u0E30\u0E15\u0E31\u0E27\u0E01\u0E23\u0E2D\u0E07 PLAY \u0E22\u0E49\u0E2D\u0E19\u0E2B\u0E25\u0E31\u0E07 35 \u0E07\u0E27\u0E14\u0E40\u0E02\u0E49\u0E32 ${gatedHitRatePercent}% (${gatedHitDraws}/${gatedTestedDraws})`;
  } else if (primaryGate !== "SKIP" && !primaryPick.isDeadZone && meetsLightFloor) {
    signalAction = "BET_LIGHT";
    signalActionLabel = isHanoiFlow ? "\u{1F7E1} \u0E40\u0E25\u0E48\u0E19\u0E40\u0E1A\u0E32 50% / \u0E04\u0E38\u0E21 2 \u0E15\u0E31\u0E27 (\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21 C10 = 5)" : "\u{1F7E1} \u0E40\u0E25\u0E48\u0E19\u0E40\u0E1A\u0E32 50% / \u0E04\u0E38\u0E21 2 \u0E15\u0E31\u0E27 (\u0E01\u0E33\u0E25\u0E31\u0E07\u0E2A\u0E30\u0E2A\u0E21\u0E41\u0E23\u0E07 Gap 3\u20135)";
    signalReason = isHanoiFlow ? `\u0E40\u0E25\u0E02 ${primaryPick.digit} \u0E04\u0E27\u0E32\u0E21\u0E23\u0E49\u0E2D\u0E19\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E1B\u0E32\u0E19\u0E01\u0E25\u0E32\u0E07 ${primaryPick.countLast10}/10 \u0E07\u0E27\u0E14 (\u0E04\u0E30\u0E41\u0E19\u0E19 ${primaryPick.score}/100) \u0E41\u0E19\u0E30\u0E19\u0E33\u0E25\u0E14\u0E44\u0E21\u0E49 50% \u0E2B\u0E23\u0E37\u0E2D\u0E25\u0E07\u0E04\u0E39\u0E48\u0E15\u0E31\u0E27\u0E01\u0E31\u0E19 ${backupPick.digit} (12 \u0E07\u0E27\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E04\u0E39\u0E48 2 \u0E15\u0E31\u0E27\u0E40\u0E02\u0E49\u0E32 ${last12DualHitDraws}/12 = ${last12DualRatePercent}%)` : `\u0E40\u0E25\u0E02 ${primaryPick.digit} \u0E04\u0E49\u0E32\u0E07 ${primaryPick.dueGap4Pos} \u0E07\u0E27\u0E14 (\u0E04\u0E30\u0E41\u0E19\u0E19 ${primaryPick.score}/100${primaryPick.missStreak > 0 ? `, \u0E04\u0E39\u0E25\u0E14\u0E32\u0E27\u0E19\u0E4C ${primaryPick.missStreak} \u0E23\u0E2D\u0E1A` : ""}) \u0E41\u0E19\u0E30\u0E19\u0E33\u0E25\u0E14\u0E44\u0E21\u0E49 50% \u0E2B\u0E23\u0E37\u0E2D\u0E25\u0E07\u0E04\u0E39\u0E48\u0E15\u0E31\u0E27\u0E01\u0E31\u0E19 ${backupPick.digit} (12 \u0E07\u0E27\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E04\u0E39\u0E48 2 \u0E15\u0E31\u0E27\u0E40\u0E02\u0E49\u0E32 ${last12DualHitDraws}/12 = ${last12DualRatePercent}%)`;
  } else {
    signalAction = "SKIP_DRAW";
    signalActionLabel = "\u{1F534} \u0E1E\u0E31\u0E01\u0E23\u0E2D\u0E1A\u0E19\u0E35\u0E49 (\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E40\u0E02\u0E49\u0E32\u0E08\u0E31\u0E07\u0E2B\u0E27\u0E30 \u2014 \u0E16\u0E19\u0E2D\u0E21\u0E40\u0E07\u0E34\u0E19\u0E15\u0E49\u0E19)";
    const skipHotLimit = isHanoiFlow ? 6 : 5;
    const skipHotNote = primaryPick.countLast10 >= skipHotLimit ? `, \u0E2D\u0E2D\u0E01\u0E16\u0E35\u0E48\u0E2D\u0E34\u0E48\u0E21\u0E15\u0E31\u0E27 ${primaryPick.countLast10}/10 \u0E07\u0E27\u0E14 (\u0E40\u0E2A\u0E35\u0E48\u0E22\u0E07\u0E14\u0E35\u0E14\u0E01\u0E25\u0E31\u0E1A)` : "";
    const skipFloorNote = !meetsLightFloor && primaryGate !== "SKIP" && !primaryPick.isDeadZone ? `, \u0E2A\u0E16\u0E34\u0E15\u0E34 35 \u0E07\u0E27\u0E14\u0E02\u0E2D\u0E07\u0E2B\u0E27\u0E22\u0E19\u0E35\u0E49 (${hitRatePercent}% / PLAY ${gatedHitRatePercent}%) \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E40\u0E01\u0E13\u0E11\u0E4C\u0E1B\u0E25\u0E2D\u0E14\u0E20\u0E31\u0E22 35%` : "";
    signalReason = isHanoiFlow ? `\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C Flow-Momentum (\u0E15\u0E31\u0E27\u0E19\u0E33 ${primaryPick.digit} \u0E04\u0E49\u0E32\u0E07 ${primaryPick.dueGap4Pos} \u0E07\u0E27\u0E14, \u0E04\u0E30\u0E41\u0E19\u0E19 ${primaryPick.score}/100${skipHotNote}${primaryPick.isDeadZone ? ", \u0E15\u0E01\u0E42\u0E0B\u0E19\u0E2B\u0E25\u0E38\u0E21/\u0E2B\u0E48\u0E32\u0E07\u0E44\u0E2B\u0E25" : ""}) \u2014 \u0E15\u0E31\u0E27\u0E01\u0E31\u0E19\u0E23\u0E2D\u0E07 ${backupPick.digit} (C10=${backupPick.countLast10}/10) \u0E04\u0E27\u0E23\u0E23\u0E2D\u0E08\u0E31\u0E07\u0E2B\u0E27\u0E30\u0E44\u0E21\u0E48\u0E1D\u0E37\u0E19\u0E41\u0E17\u0E07\u0E2B\u0E19\u0E31\u0E01` : `\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C Sweet-Spot (\u0E15\u0E31\u0E27\u0E19\u0E33 ${primaryPick.digit} \u0E04\u0E49\u0E32\u0E07 ${primaryPick.dueGap4Pos} \u0E07\u0E27\u0E14, \u0E04\u0E30\u0E41\u0E19\u0E19 ${primaryPick.score}/100${skipHotNote}${primaryPick.isDeadZone ? ", \u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E42\u0E0B\u0E19\u0E40\u0E25\u0E02\u0E15\u0E32\u0E22" : ""}${skipFloorNote}) \u2014 \u0E2B\u0E49\u0E32\u0E21\u0E1D\u0E37\u0E19\u0E41\u0E17\u0E07\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E17\u0E38\u0E19\u0E44\u0E2B\u0E25`;
  }
  const passesStandardFilter = !cbActive && signalAction === "BET_STANDARD";
  const filterSummary = `Engine V6.0 \u2022 35 \u0E07\u0E27\u0E14\u0E40\u0E02\u0E49\u0E32 ${hitRatePercent}% (\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E23\u0E2D\u0E1A PLAY \u0E40\u0E02\u0E49\u0E32 ${gatedHitRatePercent}%) | 12 \u0E07\u0E27\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 ${last12HitDraws}/${last12Tested} (${last12HitRatePercent}%) | \u0E04\u0E38\u0E21 2 \u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 ${last12DualHitDraws}/${last12Tested} (${last12DualRatePercent}%) \u2022 ${signalActionLabel}`;
  return {
    engineVersion: isHanoiFlow ? "Engine V6.0 Hanoi Flow-Momentum + C10 Saturation Gate" : "Engine V6.0 Dual-Regime (Sweet-Spot Gap 3\u20134 + Sub-Random Guard)",
    primaryPick,
    backupPick,
    allRanked,
    passesStandardFilter,
    signalAction,
    signalActionLabel,
    signalReason,
    filterSummary,
    circuitBreaker,
    randomBaselineRate: RANDOM_BASELINE,
    breakevenRate: BREAKEVEN_RATE,
    standardTargetRate: STANDARD_TARGET,
    testedDraws,
    hitDraws,
    doubleHitDraws,
    totalHitCount,
    hitRatePercent,
    last12Tested,
    last12HitDraws,
    last12HitRatePercent,
    last12DualHitDraws,
    last12DualRatePercent,
    maxMissStreak,
    gatedTestedDraws,
    gatedHitDraws,
    gatedHitRatePercent,
    simulatedBetPerDraw: BET_PER_DRAW,
    simulatedPayoutPerHit: PAYOUT_PER_HIT,
    simulatedTotalCost,
    simulatedTotalPayout,
    simulatedNetProfit,
    simulatedRoiPercent,
    recentAudits
  };
}
function computeComprehensiveStats(drawsInput = HISTORICAL_DRAWS, refDate = /* @__PURE__ */ new Date(), lotteryType = "lao") {
  const cfg = LOTTERY_CONFIGS[lotteryType] || LOTTERY_CONFIGS.lao;
  const draws = [...drawsInput].sort((a, b) => b.drawDate.localeCompare(a.drawDate));
  const totalDraws = draws.length;
  const upcoming = getUpcomingLaoDraw(refDate, cfg.defaultDaysAheadPost, draws, lotteryType);
  const targetDay = upcoming.dayOfWeek;
  const overallCounts = new Array(10).fill(0);
  const lastSeen = new Array(10).fill(totalDraws);
  const thousandsCounts = new Array(10).fill(0);
  const hundredsCounts = new Array(10).fill(0);
  const tensCounts = new Array(10).fill(0);
  const unitsCounts = new Array(10).fill(0);
  const twoDigitPairCounts = {};
  const animalCounts = {};
  let oddCount = 0;
  let evenCount = 0;
  let highCount = 0;
  let lowCount = 0;
  let totalDigitsSampled = 0;
  let totalSum4D = 0;
  let full4DDrawsCount = 0;
  let double3DCount = 0;
  const dayBuckets = {
    Sunday: { total: 0, digits: new Array(10).fill(0) },
    Monday: { total: 0, digits: new Array(10).fill(0) },
    Tuesday: { total: 0, digits: new Array(10).fill(0) },
    Wednesday: { total: 0, digits: new Array(10).fill(0) },
    Thursday: { total: 0, digits: new Array(10).fill(0) },
    Friday: { total: 0, digits: new Array(10).fill(0) },
    Saturday: { total: 0, digits: new Array(10).fill(0) }
  };
  draws.forEach((draw, drawIndex) => {
    const t3 = (draw.threeDigitsTop || draw.fourDigits.slice(-3)).padStart(3, "0");
    const d1 = parseInt(t3[0], 10);
    const d2 = parseInt(t3[1], 10);
    const d3 = parseInt(t3[2], 10);
    if (d1 === d2 || d2 === d3 || d1 === d3) {
      double3DCount++;
    }
    const d2Top = draw.twoDigitsTop || t3.slice(-2);
    if (/^\d{2}$/.test(d2Top)) {
      twoDigitPairCounts[d2Top] = (twoDigitPairCounts[d2Top] || 0) + 1;
    }
    const hasBottom = /^\d{2}$/.test(draw.twoDigitsBottom);
    if (hasBottom) {
      twoDigitPairCounts[draw.twoDigitsBottom] = (twoDigitPairCounts[draw.twoDigitsBottom] || 0) + 1;
    }
    if (draw.animalName && draw.animalNumber) {
      if (!animalCounts[draw.animalNumber]) {
        animalCounts[draw.animalNumber] = { name: draw.animalName, count: 0 };
      }
      animalCounts[draw.animalNumber].count++;
    }
    const hasThousands = !draw.isPartial && /^\d{4}$/.test(draw.fourDigits);
    const p0 = hasThousands ? parseInt(draw.fourDigits[0], 10) : -1;
    if (hasThousands) {
      thousandsCounts[p0]++;
      totalSum4D += p0 + d1 + d2 + d3;
      full4DDrawsCount++;
    }
    hundredsCounts[d1]++;
    tensCounts[d2]++;
    unitsCounts[d3]++;
    if (dayBuckets[draw.dayOfWeek]) {
      dayBuckets[draw.dayOfWeek].total++;
    }
    const digitsInDraw = hasThousands ? [p0, d1, d2, d3] : [d1, d2, d3];
    digitsInDraw.forEach((digit) => {
      overallCounts[digit]++;
      totalDigitsSampled++;
      if (lastSeen[digit] === totalDraws) {
        lastSeen[digit] = drawIndex;
      }
      if (digit % 2 === 0) evenCount++;
      else oddCount++;
      if (digit >= 5) highCount++;
      else lowCount++;
      if (dayBuckets[draw.dayOfWeek]) {
        dayBuckets[draw.dayOfWeek].digits[digit]++;
      }
    });
  });
  const double3DRatePercent = totalDraws > 0 ? Math.round(double3DCount / totalDraws * 1e3) / 10 : 2;
  const formatDigitStats = (counts, totalSample) => {
    return counts.map((count, digit) => ({
      digit,
      count,
      percentage: totalSample > 0 ? Math.round(count / totalSample * 100) : 0,
      lastSeenDrawsAgo: lastSeen[digit]
    }));
  };
  const overallDigitFrequencies = formatDigitStats(overallCounts, totalDigitsSampled);
  const sortedOverall = [...overallDigitFrequencies].sort((a, b) => b.count - a.count);
  const rawHotDigits = sortedOverall.slice(0, 3).map((s) => s.digit);
  const coldDigits = sortedOverall.slice(-3).reverse().map((s) => s.digit);
  const { latestPredictedMain3D, ...backtestReport } = runWalkForwardBacktest(draws, lotteryType);
  const v3 = runV3CoreEngine(draws, targetDay, lotteryType, latestPredictedMain3D);
  const singleDigit19Door = computeSingleDigit19DoorReport(draws, targetDay, upcoming.dayOfWeekThai, lotteryType);
  const singlePrimaryNum = parseInt(singleDigit19Door.primaryPick.digit, 10);
  const singleBackupNum = parseInt(singleDigit19Door.backupPick.digit, 10);
  const recommendedRunDigits = Array.from(
    /* @__PURE__ */ new Set([singlePrimaryNum, singleBackupNum, ...v3.rankedDigits])
  ).slice(0, 4);
  const hotDigits = recommendedRunDigits.slice(0, 3);
  const recent3Draws = draws.slice(0, 3);
  const recentDigitsList = [];
  recent3Draws.forEach((d) => {
    const src = d.isPartial ? d.threeDigitsTop : d.fourDigits;
    src.split("").forEach((ch) => {
      const val = parseInt(ch, 10);
      if (!Number.isNaN(val) && !recentDigitsList.includes(val)) {
        recentDigitsList.push(val);
      }
    });
  });
  const flowDigits = recentDigitsList.slice(0, 4);
  const killDigits = v3.rankedDigits.slice(-2).reverse();
  const topTwoDigitPairs = Object.entries(twoDigitPairCounts).map(([pair, count]) => ({ pair, count })).sort((a, b) => b.count - a.count).slice(0, 8);
  const topAnimals = Object.entries(animalCounts).map(([number, data]) => ({ number, name: data.name, count: data.count })).sort((a, b) => b.count - a.count).slice(0, 5);
  const allDayStats = {
    Sunday: {
      day: "Sunday",
      dayThai: "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C",
      totalDraws: dayBuckets.Sunday.total,
      topDigits: dayBuckets.Sunday.digits.map((count, digit) => ({ digit, count })).sort((a, b) => b.count - a.count).slice(0, 3),
      kamlangWan: 6,
      auspiciousDigits: [1, 6, 4, 9]
    },
    Monday: {
      day: "Monday",
      dayThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      totalDraws: dayBuckets.Monday.total,
      topDigits: dayBuckets.Monday.digits.map((count, digit) => ({ digit, count })).sort((a, b) => b.count - a.count).slice(0, 3),
      kamlangWan: 15,
      auspiciousDigits: [2, 4, 7, 9]
    },
    Tuesday: {
      day: "Tuesday",
      dayThai: "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      totalDraws: dayBuckets.Tuesday.total,
      topDigits: dayBuckets.Tuesday.digits.map((count, digit) => ({ digit, count })).sort((a, b) => b.count - a.count).slice(0, 3),
      kamlangWan: 8,
      auspiciousDigits: [3, 5, 8, 1]
    },
    Wednesday: {
      day: "Wednesday",
      dayThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      totalDraws: dayBuckets.Wednesday.total,
      topDigits: dayBuckets.Wednesday.digits.map((count, digit) => ({ digit, count })).sort((a, b) => b.count - a.count).slice(0, 3),
      kamlangWan: 17,
      auspiciousDigits: [4, 8, 2, 5]
    },
    Thursday: {
      day: "Thursday",
      dayThai: "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      totalDraws: dayBuckets.Thursday.total,
      topDigits: dayBuckets.Thursday.digits.map((count, digit) => ({ digit, count })).sort((a, b) => b.count - a.count).slice(0, 3),
      kamlangWan: 19,
      auspiciousDigits: [5, 7, 1, 9]
    },
    Friday: {
      day: "Friday",
      dayThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      totalDraws: dayBuckets.Friday.total,
      topDigits: dayBuckets.Friday.digits.map((count, digit) => ({ digit, count })).sort((a, b) => b.count - a.count).slice(0, 3),
      kamlangWan: 21,
      auspiciousDigits: [6, 9, 3, 1]
    },
    Saturday: {
      day: "Saturday",
      dayThai: "\u0E27\u0E31\u0E19\u0E40\u0E2A\u0E32\u0E23\u0E4C",
      totalDraws: dayBuckets.Saturday.total,
      topDigits: dayBuckets.Saturday.digits.map((count, digit) => ({ digit, count })).sort((a, b) => b.count - a.count).slice(0, 3),
      kamlangWan: 10,
      auspiciousDigits: [7, 0, 5, 8]
    }
  };
  const dayIndexToName = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
  ];
  const dayStats = {};
  cfg.drawDays.forEach((dayIdx) => {
    const dayKey = dayIndexToName[dayIdx];
    if (dayKey && allDayStats[dayKey]) {
      dayStats[dayKey] = allDayStats[dayKey];
    }
  });
  const latestDraw = draws[0];
  const latest3D = (latestDraw?.threeDigitsTop || "900").padStart(3, "0");
  const targetDaySpec = allDayStats[targetDay] || allDayStats.Wednesday;
  const {
    main3D,
    main4D,
    hDigit,
    tDigit,
    uDigit,
    kDigit,
    coreSets13,
    doubleShieldSets,
    all15Sets,
    top2PairsRanked,
    bottom2PairsRanked,
    supporting4D,
    w6_4DSets,
    rankedDigits,
    compositeScores,
    lastSeen3D,
    hLastSeen,
    tLastSeen,
    uLastSeen,
    kLastSeen
  } = v3;
  const core4 = rankedDigits.slice(0, 4);
  const core5 = rankedDigits.slice(0, 5);
  const core6 = rankedDigits.slice(0, 6);
  const tier1Gold = all15Sets.slice(0, 3);
  const tier2Silver = all15Sets.slice(3, 7);
  const tier3Shield = all15Sets.slice(7, 15);
  const permutations6 = generateUniquePermutations3D(main3D);
  while (permutations6.length < 6 && coreSets13[permutations6.length]) {
    permutations6.push(coreSets13[permutations6.length]);
  }
  const w4Sets = [main3D];
  for (let i = 0; i < core4.length && w4Sets.length < 4; i++) {
    const sub = core4.filter((_, idx) => idx !== i).join("");
    if (!w4Sets.includes(sub)) w4Sets.push(sub);
  }
  const w5Sets = [main3D];
  for (let i = 0; i < core5.length && w5Sets.length < 10; i++) {
    for (let j = i + 1; j < core5.length && w5Sets.length < 10; j++) {
      for (let k = j + 1; k < core5.length && w5Sets.length < 10; k++) {
        const s = `${core5[i]}${core5[j]}${core5[k]}`;
        if (!w5Sets.includes(s)) w5Sets.push(s);
      }
    }
  }
  const derivedTop2 = top2PairsRanked[0] || main3D.slice(-2);
  const derivedBottom2 = bottom2PairsRanked[0] || `${kDigit}${hDigit}`;
  const twoTopList = top2PairsRanked.slice(0, 6);
  const twoBottomList = bottom2PairsRanked.slice(0, 6);
  const animalPrimary = findAnimalForNumber(derivedTop2);
  const animalSecondary = findAnimalForNumber(derivedBottom2);
  const calibratedConfidence = Math.min(92, Math.max(68, Math.round(backtestReport.run2Rate)));
  const dataSources = [
    {
      id: "ds-1",
      name: "Due-Gap Rebound (\u0E14\u0E31\u0E0A\u0E19\u0E35\u0E40\u0E25\u0E02\u0E04\u0E49\u0E32\u0E07\u0E23\u0E2D\u0E1A 3 \u0E15\u0E31\u0E27\u0E1A\u0E19)",
      category: "Mean-Reversion Engine",
      description: "\u0E08\u0E31\u0E1A\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E2B\u0E48\u0E32\u0E07\u0E2B\u0E32\u0E22\u0E08\u0E32\u0E01\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25 3 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E19\u0E32\u0E19\u0E17\u0E35\u0E48\u0E2A\u0E38\u0E14 (\u0E1E\u0E34\u0E2A\u0E39\u0E08\u0E19\u0E4C\u0E22\u0E49\u0E2D\u0E19\u0E2B\u0E25\u0E31\u0E07 35 \u0E07\u0E27\u0E14 \u0E27\u0E34\u0E48\u0E07/\u0E23\u0E39\u0E14\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E07\u0E16\u0E36\u0E07 " + backtestReport.run2Rate + "%)",
      extractedDigits: rankedDigits.slice(0, 3),
      confidence: Math.round(backtestReport.run2Rate),
      weight: 35,
      indicator: `\u0E40\u0E25\u0E02\u0E04\u0E49\u0E32\u0E07\u0E40\u0E14\u0E48\u0E19: ${rankedDigits[0]} (\u0E2B\u0E48\u0E32\u0E07 ${lastSeen3D[rankedDigits[0]]} \u0E07\u0E27\u0E14), ${rankedDigits[1]} (\u0E2B\u0E48\u0E32\u0E07 ${lastSeen3D[rankedDigits[1]]} \u0E07\u0E27\u0E14)`
    },
    {
      id: "ds-2",
      name: "Positional Due-Gap (\u0E08\u0E38\u0E14\u0E2D\u0E31\u0E49\u0E19\u0E23\u0E32\u0E22\u0E2B\u0E25\u0E31\u0E01 \u0E23\u0E49\u0E2D\u0E22-\u0E2A\u0E34\u0E1A-\u0E2B\u0E19\u0E48\u0E27\u0E22)",
      category: "Positional Matrix",
      description: "\u0E04\u0E33\u0E19\u0E27\u0E13\u0E23\u0E30\u0E22\u0E30\u0E2B\u0E48\u0E32\u0E07\u0E01\u0E32\u0E23\u0E2D\u0E2D\u0E01\u0E02\u0E2D\u0E07\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E22\u0E01\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E2B\u0E25\u0E31\u0E01\u0E23\u0E49\u0E2D\u0E22 \u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E34\u0E1A \u0E41\u0E25\u0E30\u0E2B\u0E25\u0E31\u0E01\u0E2B\u0E19\u0E48\u0E27\u0E22",
      extractedDigits: [hDigit, tDigit, uDigit],
      confidence: 84,
      weight: 20,
      indicator: `\u0E23\u0E49\u0E2D\u0E22:${hDigit}(\u0E04\u0E49\u0E32\u0E07${hLastSeen[hDigit]}) \u0E2A\u0E34\u0E1A:${tDigit}(\u0E04\u0E49\u0E32\u0E07${tLastSeen[tDigit]}) \u0E2B\u0E19\u0E48\u0E27\u0E22:${uDigit}(\u0E04\u0E49\u0E32\u0E07${uLastSeen[uDigit]})`
    },
    {
      id: "ds-3",
      name: `\u0E2A\u0E21\u0E14\u0E38\u0E25\u0E04\u0E27\u0E32\u0E21\u0E16\u0E35\u0E48 ${totalDraws} \u0E07\u0E27\u0E14 (Deficit Balance)`,
      category: "Statistical Equilibrium",
      description: "\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E2D\u0E2D\u0E01\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E04\u0E48\u0E32\u0E04\u0E32\u0E14\u0E2B\u0E27\u0E31\u0E07\u0E43\u0E19\u0E23\u0E30\u0E22\u0E30\u0E01\u0E25\u0E32\u0E07\u0E21\u0E35\u0E41\u0E23\u0E07\u0E14\u0E35\u0E14\u0E01\u0E25\u0E31\u0E1A (Mean-Reversion)",
      extractedDigits: coldDigits,
      confidence: 80,
      weight: 12,
      indicator: `\u0E40\u0E25\u0E02\u0E04\u0E49\u0E32\u0E07\u0E2A\u0E21\u0E14\u0E38\u0E25: ${coldDigits.join(", ")} (\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E25\u0E38\u0E48\u0E21\u0E23\u0E49\u0E2D\u0E19\u0E40\u0E14\u0E34\u0E21 ${rawHotDigits.join(", ")})`
    },
    {
      id: "ds-4",
      name: `Day-of-Week Deficit \u0E40\u0E09\u0E1E\u0E32\u0E30${targetDaySpec.dayThai} (\u0E44\u0E23\u0E49\u0E44\u0E1A\u0E41\u0E2D\u0E2A)`,
      category: "Day-of-Week Segregation",
      description: `\u0E15\u0E31\u0E14\u0E04\u0E48\u0E32\u0E01\u0E33\u0E25\u0E31\u0E07\u0E27\u0E31\u0E19\u0E15\u0E32\u0E22\u0E15\u0E31\u0E27\u0E2D\u0E2D\u0E01 \u0E41\u0E25\u0E49\u0E27\u0E04\u0E33\u0E19\u0E27\u0E13\u0E2A\u0E48\u0E27\u0E19\u0E15\u0E48\u0E32\u0E07\u0E02\u0E32\u0E14\u0E2A\u0E21\u0E14\u0E38\u0E25\u0E08\u0E32\u0E01\u0E2A\u0E16\u0E34\u0E15\u0E34${targetDaySpec.dayThai}\u0E08\u0E23\u0E34\u0E07`,
      extractedDigits: rankedDigits.slice(0, 3),
      confidence: 78,
      weight: 10,
      indicator: `\u0E0A\u0E14\u0E40\u0E0A\u0E22\u0E2A\u0E21\u0E14\u0E38\u0E25${targetDaySpec.dayThai}: ${rankedDigits.slice(0, 3).join(", ")}`
    },
    {
      id: "ds-5",
      name: `Empirical Markov Transition \u0E08\u0E32\u0E01\u0E07\u0E27\u0E14 ${latest3D}`,
      category: "Transition Matrix",
      description: "\u0E04\u0E27\u0E32\u0E21\u0E19\u0E48\u0E32\u0E08\u0E30\u0E40\u0E1B\u0E47\u0E19\u0E40\u0E0A\u0E34\u0E07\u0E40\u0E07\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E02\u0E08\u0E32\u0E01\u0E40\u0E25\u0E02\u0E07\u0E27\u0E14\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E40\u0E25\u0E02\u0E07\u0E27\u0E14\u0E16\u0E31\u0E14\u0E44\u0E1B\u0E42\u0E14\u0E22\u0E2D\u0E34\u0E07\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E08\u0E23\u0E34\u0E07",
      extractedDigits: flowDigits.slice(0, 3),
      confidence: 76,
      weight: 8,
      indicator: `\u0E40\u0E25\u0E02\u0E07\u0E27\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 ${latest3D} \u2192 \u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E2A\u0E39\u0E48 ${rankedDigits[0]}, ${rankedDigits[1]}`
    },
    {
      id: "ds-6",
      name: "\u0E15\u0E32\u0E23\u0E32\u0E07\u0E04\u0E27\u0E32\u0E21\u0E19\u0E48\u0E32\u0E08\u0E30\u0E40\u0E1B\u0E47\u0E19 2 \u0E15\u0E31\u0E27\u0E1A\u0E19-\u0E25\u0E48\u0E32\u0E07 100 \u0E04\u0E39\u0E48 (00-99 Matrix)",
      category: "2D Pair Optimization",
      description: `\u0E08\u0E31\u0E14\u0E2D\u0E31\u0E19\u0E14\u0E31\u0E1A 100 \u0E04\u0E39\u0E48\u0E1A\u0E19-\u0E25\u0E48\u0E32\u0E07\u0E08\u0E32\u0E01\u0E04\u0E30\u0E41\u0E19\u0E19\u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E34\u0E1A\xD7\u0E2B\u0E25\u0E31\u0E01\u0E2B\u0E19\u0E48\u0E27\u0E22 (Backtest 5 \u0E04\u0E39\u0E48\u0E40\u0E02\u0E49\u0E32 ${backtestReport.twoTop5Rate}%)`,
      extractedDigits: [parseInt(twoTopList[0][0], 10), parseInt(twoTopList[0][1], 10)],
      confidence: Math.max(60, Math.round(backtestReport.twoTop8Rate + 35)),
      weight: 8,
      indicator: `2 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E40\u0E14\u0E48\u0E19: ${twoTopList.slice(0, 5).join(", ")}`
    },
    {
      id: "ds-7",
      name: "\u0E15\u0E31\u0E27\u0E01\u0E23\u0E2D\u0E07\u0E1C\u0E25\u0E23\u0E27\u0E21 Sum-Band [8\u201321] & Parity Balance",
      category: "Gaussian Filter",
      description: "\u0E04\u0E31\u0E14\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E0A\u0E38\u0E14 3 \u0E15\u0E31\u0E27\u0E17\u0E35\u0E48\u0E21\u0E35\u0E1C\u0E25\u0E23\u0E27\u0E21\u0E43\u0E19\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E2D\u0E2D\u0E01\u0E08\u0E23\u0E34\u0E07\u0E21\u0E32\u0E01\u0E17\u0E35\u0E48\u0E2A\u0E38\u0E14 (7\u201323) \u0E41\u0E25\u0E30\u0E40\u0E25\u0E35\u0E48\u0E22\u0E07\u0E40\u0E25\u0E02\u0E04\u0E39\u0E48/\u0E04\u0E35\u0E48\u0E25\u0E49\u0E27\u0E19",
      extractedDigits: [hDigit, tDigit, uDigit],
      confidence: 86,
      weight: 7,
      indicator: `\u0E1C\u0E25\u0E23\u0E27\u0E21 ${main3D} = ${hDigit + tDigit + uDigit} (\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E42\u0E0B\u0E19\u0E21\u0E32\u0E15\u0E23\u0E10\u0E32\u0E19 8\u201321)`
    }
  ];
  const isCoolDown = singleDigit19Door.signalAction === "COOL_DOWN";
  const latestReview = {
    drawDateThai: latestDraw?.drawDateThai || "-",
    actualSixDigits: latestDraw?.sixDigits || "------",
    actualFourDigits: latestDraw?.fourDigits || "----",
    actualThreeDigits: latestDraw?.threeDigitsTop || "---",
    actualTwoDigitsTop: latestDraw?.twoDigitsTop || "--",
    actualTwoDigitsBottom: latestDraw?.twoDigitsBottom || "--",
    actualAnimal: `${latestDraw?.animalName || "-"} (${latestDraw?.animalNumber || "--"})`,
    previousPredicted: isCoolDown ? "\u23F8\uFE0F COOL-DOWN (\u0E1E\u0E31\u0E01\u0E14\u0E39\u0E40\u0E0A\u0E34\u0E07 - \u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E01\u0E31\u0E19 2 \u0E23\u0E2D\u0E1A) \u2014 \u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27" : `V6.0 \u0E23\u0E39\u0E14 "${singleDigit19Door.primaryPick.digit}" (\u0E01\u0E31\u0E19 ${singleDigit19Door.backupPick.digit}) | 3 \u0E15\u0E31\u0E27 ${main3D}`,
    hits: [
      lotteryType === "hanoi" ? `Engine V6.0 Hanoi Flow-Momentum (PrevTop Carry + Hot20 + Markov + C10\u22644 Gate): 35 \u0E07\u0E27\u0E14\u0E40\u0E02\u0E49\u0E32 ${singleDigit19Door.hitRatePercent}% (\u0E23\u0E2D\u0E1A PLAY \u0E40\u0E02\u0E49\u0E32 ${singleDigit19Door.gatedHitRatePercent}%) | 12 \u0E07\u0E27\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 ${singleDigit19Door.last12HitDraws}/${singleDigit19Door.last12Tested} (${singleDigit19Door.last12HitRatePercent}%) | \u0E04\u0E38\u0E21 2 \u0E15\u0E31\u0E27 ${singleDigit19Door.last12DualHitDraws}/${singleDigit19Door.last12Tested} (${singleDigit19Door.last12DualRatePercent}%)` : `Engine V6.0 Dual-Regime: 35 \u0E07\u0E27\u0E14\u0E40\u0E02\u0E49\u0E32 ${singleDigit19Door.hitRatePercent}% (\u0E23\u0E2D\u0E1A PLAY \u0E40\u0E02\u0E49\u0E32 ${singleDigit19Door.gatedHitRatePercent}%) | \u0E04\u0E38\u0E21 2 \u0E15\u0E31\u0E27 12 \u0E07\u0E27\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E40\u0E02\u0E49\u0E32 ${singleDigit19Door.last12DualHitDraws}/${singleDigit19Door.last12Tested} (${singleDigit19Door.last12DualRatePercent}%)`,
      `2 \u0E15\u0E31\u0E27\u0E1A\u0E19 (Positional Markov + Cross-Pair) & 2 \u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07 (Warm-15 + Anti-Repeat): Top 8 \u0E40\u0E02\u0E49\u0E32 ${backtestReport.twoTop8Rate}% \u2022 Bot 8 \u0E40\u0E02\u0E49\u0E32 ${backtestReport.twoBot8Rate}%`
    ],
    misses: [
      lotteryType === "hanoi" ? `\u0E2A\u0E32\u0E40\u0E2B\u0E15\u0E38\u0E08\u0E23\u0E34\u0E07\u0E17\u0E35\u0E48\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21\u0E2B\u0E25\u0E38\u0E14\u0E15\u0E48\u0E2D\u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07\u0E01\u0E48\u0E2D\u0E19\u0E41\u0E01\u0E49 V6.0: \u0E2A\u0E39\u0E15\u0E23\u0E40\u0E14\u0E34\u0E21\u0E43\u0E0A\u0E49\u0E23\u0E30\u0E1A\u0E1A Mean-Reversion (\u0E14\u0E31\u0E01\u0E40\u0E25\u0E02\u0E04\u0E49\u0E32\u0E07 Gap 3\u20135 + \u0E25\u0E14\u0E04\u0E30\u0E41\u0E19\u0E19\u0E40\u0E25\u0E02\u0E23\u0E49\u0E2D\u0E19 + \u0E04\u0E39\u0E25\u0E14\u0E32\u0E27\u0E19\u0E4C) \u0E0B\u0E36\u0E48\u0E07\u0E15\u0E23\u0E07\u0E02\u0E49\u0E32\u0E21\u0E01\u0E31\u0E1A\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34 XSMB (Gap 0 \u0E40\u0E02\u0E49\u0E32 39.7% / \u0E40\u0E25\u0E02\u0E08\u0E32\u0E01 2 \u0E1A\u0E19\u0E07\u0E27\u0E14\u0E01\u0E48\u0E2D\u0E19\u0E0B\u0E49\u0E33\u0E40\u0E02\u0E49\u0E32 44.6% \u0E2A\u0E48\u0E27\u0E19 Gap 5 \u0E40\u0E02\u0E49\u0E32\u0E40\u0E1E\u0E35\u0E22\u0E07 19.4%) \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E0A\u0E48\u0E27\u0E07 74 \u0E07\u0E27\u0E14\u0E40\u0E01\u0E48\u0E32\u0E40\u0E04\u0E22\u0E23\u0E48\u0E27\u0E07\u0E16\u0E36\u0E07 22.9%` : `\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25 Walk-Forward \u0E22\u0E49\u0E2D\u0E19\u0E2B\u0E25\u0E31\u0E07 ${singleDigit19Door.testedDraws} \u0E07\u0E27\u0E14: \u0E41\u0E19\u0E30\u0E19\u0E33\u0E1B\u0E0F\u0E34\u0E1A\u0E31\u0E15\u0E34\u0E15\u0E32\u0E21 Signal Gate \u0E41\u0E25\u0E30\u0E2B\u0E25\u0E35\u0E01\u0E40\u0E25\u0E35\u0E48\u0E22\u0E07\u0E2B\u0E27\u0E22\u0E17\u0E35\u0E48\u0E21\u0E35\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E04\u0E48\u0E32\u0E2A\u0E38\u0E48\u0E21 35%`,
      `\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E08\u0E23\u0E34\u0E07 ${singleDigit19Door.last12Tested} \u0E07\u0E27\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 (Out-of-Sample): \u0E23\u0E39\u0E14\u0E15\u0E31\u0E27\u0E40\u0E14\u0E35\u0E22\u0E27\u0E40\u0E02\u0E49\u0E32 ${singleDigit19Door.last12HitDraws}/${singleDigit19Door.last12Tested} (${singleDigit19Door.last12HitRatePercent}%) | \u0E1E\u0E25\u0E32\u0E14\u0E15\u0E34\u0E14\u0E01\u0E31\u0E19\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 ${singleDigit19Door.maxMissStreak} \u0E07\u0E27\u0E14`
    ],
    aiCalibrationNote: `${singleDigit19Door.signalActionLabel} \u2014 ${singleDigit19Door.signalReason}`
  };
  const fourDigitConviction = {
    mainPick: main4D,
    confidenceScore: calibratedConfidence,
    positionBreakdown: {
      thousands: { digit: String(kDigit), reason: `\u0E2B\u0E25\u0E31\u0E01\u0E1E\u0E31\u0E19\u0E04\u0E49\u0E32\u0E07 ${kLastSeen[kDigit]} \u0E07\u0E27\u0E14 \u2022 \u0E04\u0E30\u0E41\u0E19\u0E19\u0E23\u0E27\u0E21 ${compositeScores[kDigit]}` },
      hundreds: { digit: String(hDigit), reason: `\u0E2B\u0E25\u0E31\u0E01\u0E23\u0E49\u0E2D\u0E22\u0E04\u0E49\u0E32\u0E07 ${hLastSeen[hDigit]} \u0E07\u0E27\u0E14 \u2022 V6.0 Score ${Math.round(v3.hundredScores[hDigit])}` },
      tens: { digit: String(tDigit), reason: `\u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E34\u0E1A\u0E04\u0E49\u0E32\u0E07 ${tLastSeen[tDigit]} \u0E07\u0E27\u0E14 \u2022 V6.0 Score ${Math.round(v3.tenScores[tDigit])}` },
      units: { digit: String(uDigit), reason: `\u0E2B\u0E25\u0E31\u0E01\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E04\u0E49\u0E32\u0E07 ${uLastSeen[uDigit]} \u0E07\u0E27\u0E14 \u2022 V6.0 Score ${Math.round(v3.unitScores[uDigit])}` }
    },
    supportingPicks: supporting4D,
    wheeling5Digits: core5.map(String),
    wheeling6Digits: core6.map(String),
    wheeling6Sets: w6_4DSets,
    permutations24: [main4D, ...supporting4D],
    derivedThreeDigits: coreSets13.slice(0, 4),
    derivedTwoDigits: {
      top: derivedTop2,
      bottom: derivedBottom2
    },
    dualBlock: {
      frontPairs: twoBottomList.slice(0, 4),
      backPairs: twoTopList.slice(0, 4),
      pairedCombinations: [main4D, ...supporting4D]
    },
    totalSum: kDigit + hDigit + tDigit + uDigit,
    animalLink: animalSecondary,
    lastDrawReview: latestReview,
    systemAutopsy: {
      title: "\u0E2D\u0E31\u0E1B\u0E40\u0E01\u0E23\u0E14 Engine V6.0 Dual-Regime: \u0E22\u0E01\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E2A\u0E39\u0E15\u0E23\u0E44\u0E2B\u0E25\u0E2E\u0E32\u0E19\u0E2D\u0E22 Flow-Momentum (74 \u0E07\u0E27\u0E14\u0E40\u0E02\u0E49\u0E32 50% / PLAY 67.9%) + \u0E2A\u0E39\u0E15\u0E23 Rebound \u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27/\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C",
      subtitle: `\u0E0A\u0E31\u0E19\u0E2A\u0E39\u0E15\u0E23\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E08\u0E23\u0E34\u0E07 ${totalDraws} \u0E07\u0E27\u0E14\u0E16\u0E36\u0E07 ${latestDraw?.drawDateThai || "30 \u0E1E.\u0E22. 69"} \u0E1E\u0E1A\u0E2A\u0E32\u0E40\u0E2B\u0E15\u0E38\u0E17\u0E35\u0E48\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21\u0E2B\u0E25\u0E38\u0E14\u0E15\u0E48\u0E2D\u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07 \u2192 \u0E41\u0E22\u0E01\u0E40\u0E2D\u0E19\u0E08\u0E34\u0E19 Dual-Regime \u0E40\u0E1B\u0E47\u0E19 V6.0 (${singleDigit19Door.signalActionLabel})`,
      missedHistory: [
        {
          drawDateThai: "\u0E08\u0E38\u0E14\u0E1A\u0E2D\u0E14 #1 (CRITICAL \u0E2E\u0E32\u0E19\u0E2D\u0E22): \u0E40\u0E2D\u0E32\u0E2A\u0E39\u0E15\u0E23 Gap 3\u20135 + Cold-C10 \u0E44\u0E1B\u0E43\u0E0A\u0E49\u0E01\u0E31\u0E1A XSMB \u0E17\u0E35\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E40\u0E25\u0E02\u0E44\u0E2B\u0E25",
          actual4D: "\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21 74 \u0E07\u0E27\u0E14 (24\u201330 \u0E1E.\u0E22. \u0E40\u0E02\u0E49\u0E32\u0E41\u0E04\u0E48 2/7)",
          predicted4D: "V5.3 \u0E14\u0E31\u0E19 Gap 4\u20135 (48/46pt) + \u0E01\u0E14 Gap 0 \u0E40\u0E2B\u0E25\u0E37\u0E2D 2pt",
          missedParts: "\u0E43\u0E19\u0E2E\u0E32\u0E19\u0E2D\u0E22 Gap 5 \u0E40\u0E02\u0E49\u0E32\u0E40\u0E1E\u0E35\u0E22\u0E07 19.4% \u0E41\u0E25\u0E30 Gap 4 \u0E40\u0E02\u0E49\u0E32 32.6% \u0E02\u0E13\u0E30\u0E17\u0E35\u0E48 Gap 0 \u0E40\u0E02\u0E49\u0E32\u0E16\u0E36\u0E07 39.7% \u0E41\u0E25\u0E30\u0E40\u0E25\u0E02\u0E08\u0E32\u0E01 2 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E07\u0E27\u0E14\u0E01\u0E48\u0E2D\u0E19\u0E40\u0E02\u0E49\u0E32 44.6%",
          diagnosis: "V6.0 \u0E41\u0E22\u0E01\u0E40\u0E2D\u0E19\u0E08\u0E34\u0E19 Hanoi Flow-Momentum (PrevTop + Hot20 + Markov) \u0E1E\u0E38\u0E48\u0E07\u0E40\u0E1B\u0E47\u0E19 50.0% \u0E15\u0E25\u0E2D\u0E14 74 \u0E07\u0E27\u0E14 (\u0E41\u0E25\u0E30\u0E40\u0E02\u0E49\u0E32 6/7 \u0E07\u0E27\u0E14\u0E43\u0E19\u0E2A\u0E31\u0E1B\u0E14\u0E32\u0E2B\u0E4C\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14!)"
        },
        {
          drawDateThai: "\u0E08\u0E38\u0E14\u0E1A\u0E2D\u0E14 #2 (CRITICAL \u0E2E\u0E32\u0E19\u0E2D\u0E22): \u0E04\u0E39\u0E25\u0E14\u0E32\u0E27\u0E19\u0E4C (-10/-22) \u0E25\u0E07\u0E42\u0E17\u0E29\u0E40\u0E25\u0E02\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E17\u0E35\u0E48\u0E40\u0E1E\u0E34\u0E48\u0E07\u0E1E\u0E25\u0E32\u0E14\u0E23\u0E2D\u0E1A\u0E40\u0E14\u0E35\u0E22\u0E27",
          actual4D: "\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21 39 \u0E07\u0E27\u0E14\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E23\u0E48\u0E27\u0E07\u0E40\u0E2B\u0E25\u0E37\u0E2D 22.9% (PLAY 0/6)",
          predicted4D: "\u0E1E\u0E2D\u0E01\u0E14\u0E04\u0E39\u0E25\u0E14\u0E32\u0E27\u0E19\u0E4C \u0E23\u0E30\u0E1A\u0E1A\u0E40\u0E14\u0E49\u0E07\u0E44\u0E1B\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E15\u0E31\u0E27\u0E23\u0E2D\u0E07\u0E17\u0E35\u0E48\u0E2D\u0E48\u0E2D\u0E19\u0E01\u0E27\u0E48\u0E32",
          missedParts: "\u0E40\u0E25\u0E02\u0E2E\u0E32\u0E19\u0E2D\u0E22\u0E17\u0E35\u0E48\u0E23\u0E49\u0E2D\u0E19\u0E23\u0E30\u0E22\u0E30 20 \u0E07\u0E27\u0E14\u0E16\u0E49\u0E32\u0E1E\u0E25\u0E32\u0E14 1 \u0E27\u0E31\u0E19\u0E22\u0E31\u0E07\u0E21\u0E35\u0E41\u0E23\u0E07\u0E44\u0E2B\u0E25\u0E15\u0E48\u0E2D \u0E01\u0E32\u0E23\u0E2B\u0E31\u0E01\u0E04\u0E39\u0E25\u0E14\u0E32\u0E27\u0E19\u0E4C\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E02\u0E49\u0E32\u0E2B\u0E25\u0E48\u0E19\u0E08\u0E32\u0E01 50.0% \u0E40\u0E2B\u0E25\u0E37\u0E2D 44.6%",
          diagnosis: "V6.0 \u0E1B\u0E25\u0E14\u0E04\u0E39\u0E25\u0E14\u0E32\u0E27\u0E19\u0E4C\u0E43\u0E19\u0E42\u0E2B\u0E21\u0E14\u0E2E\u0E32\u0E19\u0E2D\u0E22 Flow-Momentum \u0E41\u0E25\u0E30\u0E22\u0E49\u0E32\u0E22\u0E44\u0E1B\u0E04\u0E38\u0E21\u0E04\u0E27\u0E32\u0E21\u0E40\u0E2A\u0E35\u0E48\u0E22\u0E07\u0E17\u0E35\u0E48 Signal Gate (C10 \u2264 4 \u2192 PLAY 67.9%) \u0E41\u0E17\u0E19"
        },
        {
          drawDateThai: "\u0E08\u0E38\u0E14\u0E1A\u0E2D\u0E14 #3 (HIGH): 2 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E2E\u0E32\u0E19\u0E2D\u0E22 & \u0E15\u0E31\u0E27\u0E01\u0E23\u0E2D\u0E07\u0E2B\u0E27\u0E22\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E04\u0E48\u0E32\u0E2A\u0E38\u0E48\u0E21 35%",
          actual4D: "\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21 2 \u0E15\u0E31\u0E27\u0E1A\u0E19 Top 5 \u0E40\u0E14\u0E34\u0E21\u0E40\u0E02\u0E49\u0E32 2.9% | \u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19 27.6%",
          predicted4D: "2 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E2D\u0E34\u0E07 Gap 3\u20135 \u0E40\u0E22\u0E47\u0E19 + \u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19\u0E22\u0E31\u0E07\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E40\u0E02\u0E49\u0E32 LIGHT",
          missedParts: "2 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E2E\u0E32\u0E19\u0E2D\u0E22\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E19\u0E49\u0E33\u0E2B\u0E19\u0E31\u0E01\u0E40\u0E25\u0E02\u0E44\u0E2B\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 \u0E41\u0E25\u0E30\u0E2B\u0E27\u0E22\u0E1F\u0E2D\u0E23\u0E4C\u0E21\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E2A\u0E38\u0E48\u0E21\u0E22\u0E31\u0E07\u0E2D\u0E2D\u0E01\u0E2A\u0E31\u0E0D\u0E0D\u0E32\u0E13\u0E40\u0E25\u0E48\u0E19\u0E40\u0E1A\u0E32",
          diagnosis: "V6.0 \u0E1C\u0E2A\u0E32\u0E19 Hanoi Flow Boost \u0E40\u0E02\u0E49\u0E32\u0E43\u0E19\u0E15\u0E32\u0E23\u0E32\u0E07 2 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E2E\u0E32\u0E19\u0E2D\u0E22 \u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E25\u0E47\u0E2D\u0E01 Sub-Random Guard (<35% \u2192 SKIP) \u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E17\u0E38\u0E01\u0E2B\u0E27\u0E22"
        }
      ],
      blindSpots: [
        {
          title: '\u0E08\u0E38\u0E14\u0E1A\u0E2D\u0E14\u0E17\u0E35\u0E48 1 (CRITICAL): \u0E43\u0E0A\u0E49\u0E2A\u0E21\u0E21\u0E15\u0E34\u0E10\u0E32\u0E19 "\u0E40\u0E25\u0E02\u0E04\u0E49\u0E32\u0E07 Gap 3\u20135" \u0E1C\u0E34\u0E14\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E2B\u0E27\u0E22 (Hanoi Regime Mismatch)',
          severity: "CRITICAL",
          cause: "\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27/\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C\u0E21\u0E35\u0E41\u0E23\u0E07\u0E14\u0E35\u0E14\u0E01\u0E25\u0E31\u0E1A\u0E17\u0E35\u0E48 Gap 3\u20135 (55\u201387%) \u0E41\u0E15\u0E48\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21\u0E2D\u0E2D\u0E01 27 \u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E15\u0E48\u0E2D\u0E27\u0E31\u0E19 (XSMB) \u0E08\u0E36\u0E07\u0E40\u0E01\u0E34\u0E14\u0E41\u0E19\u0E27\u0E42\u0E19\u0E49\u0E21\u0E40\u0E25\u0E02\u0E44\u0E2B\u0E25\u0E0B\u0E49\u0E33 (Gap 0 = 39.7%, \u0E40\u0E25\u0E02 2 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E07\u0E27\u0E14\u0E01\u0E48\u0E2D\u0E19 = 44.6%) \u0E41\u0E25\u0E30 Gap 5 \u0E15\u0E01\u0E2B\u0E25\u0E38\u0E21\u0E40\u0E2B\u0E25\u0E37\u0E2D 19.4%",
          fixApplied: `\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E40\u0E2D\u0E19\u0E08\u0E34\u0E19\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E17\u0E32\u0E07 Hanoi Flow-Momentum \u0E41\u0E22\u0E01\u0E08\u0E32\u0E01 Mean-Reversion \u2014 \u0E1C\u0E25\u0E15\u0E23\u0E27\u0E08\u0E08\u0E23\u0E34\u0E07 74 \u0E07\u0E27\u0E14\u0E19\u0E34\u0E48\u0E07\u0E17\u0E31\u0E49\u0E07\u0E2A\u0E2D\u0E07\u0E0A\u0E48\u0E27\u0E07 (51.4% \u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 / 48.7% \u0E0A\u0E48\u0E27\u0E07\u0E40\u0E01\u0E48\u0E32) \u0E41\u0E25\u0E30\u0E23\u0E2D\u0E1A PLAY \u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E07\u0E16\u0E36\u0E07 67.9%`
        },
        {
          title: "\u0E08\u0E38\u0E14\u0E1A\u0E2D\u0E14\u0E17\u0E35\u0E48 2 (CRITICAL): Over-Penalty Cooldown & \u0E40\u0E25\u0E02\u0E2D\u0E34\u0E48\u0E21\u0E15\u0E31\u0E27 C10 \u2265 6 \u0E43\u0E19\u0E2E\u0E32\u0E19\u0E2D\u0E22",
          severity: "CRITICAL",
          cause: "\u0E01\u0E32\u0E23\u0E2B\u0E31\u0E01\u0E04\u0E39\u0E25\u0E14\u0E32\u0E27\u0E19\u0E4C -10/-22 \u0E17\u0E33\u0E43\u0E2B\u0E49\u0E40\u0E2A\u0E35\u0E22\u0E40\u0E25\u0E02\u0E44\u0E2B\u0E25\u0E15\u0E31\u0E27\u0E08\u0E23\u0E34\u0E07 \u0E41\u0E25\u0E30\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E2D\u0E2D\u0E01\u0E16\u0E35\u0E48 \u2265 6 \u0E04\u0E23\u0E31\u0E49\u0E07\u0E43\u0E19 10 \u0E07\u0E27\u0E14\u0E21\u0E35\u0E20\u0E32\u0E27\u0E30\u0E2D\u0E34\u0E48\u0E21\u0E15\u0E31\u0E27 (\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E02\u0E49\u0E32 36.7% \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E08\u0E38\u0E14\u0E04\u0E38\u0E49\u0E21\u0E17\u0E38\u0E19 40%)",
          fixApplied: `\u0E22\u0E01\u0E40\u0E25\u0E34\u0E01\u0E04\u0E39\u0E25\u0E14\u0E32\u0E27\u0E19\u0E4C\u0E43\u0E19\u0E2A\u0E32\u0E22 Flow-Momentum \u0E41\u0E25\u0E49\u0E27\u0E43\u0E0A\u0E49 Signal Gate \u0E04\u0E31\u0E14\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E23\u0E2D\u0E1A C10 \u2264 4 \u0E40\u0E1B\u0E47\u0E19 PLAY (\u0E40\u0E02\u0E49\u0E32 67.9%), C10 = 5 \u0E40\u0E1B\u0E47\u0E19 LIGHT (43.8%), \u0E41\u0E25\u0E30 C10 \u2265 6 \u0E40\u0E1B\u0E47\u0E19 SKIP`
        },
        {
          title: "\u0E08\u0E38\u0E14\u0E1A\u0E2D\u0E14\u0E17\u0E35\u0E48 3 (HIGH): \u0E2A\u0E39\u0E15\u0E23 2 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E2E\u0E32\u0E19\u0E2D\u0E22\u0E40\u0E14\u0E34\u0E21\u0E2D\u0E34\u0E07\u0E40\u0E25\u0E02\u0E40\u0E22\u0E47\u0E19 Gap 3\u20135 \u0E21\u0E32\u0E01\u0E40\u0E01\u0E34\u0E19\u0E44\u0E1B",
          severity: "HIGH",
          cause: "\u0E15\u0E32\u0E23\u0E32\u0E07 100 \u0E04\u0E39\u0E48 2 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E40\u0E14\u0E34\u0E21\u0E16\u0E48\u0E27\u0E07\u0E19\u0E49\u0E33\u0E2B\u0E19\u0E31\u0E01\u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E34\u0E1A/\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E08\u0E32\u0E01\u0E40\u0E25\u0E02\u0E04\u0E49\u0E32\u0E07 \u0E17\u0E33\u0E43\u0E2B\u0E49 Top 5 \u0E2E\u0E32\u0E19\u0E2D\u0E22\u0E40\u0E02\u0E49\u0E32\u0E41\u0E04\u0E48 2.9%",
          fixApplied: "\u0E1C\u0E2A\u0E32\u0E19\u0E04\u0E30\u0E41\u0E19\u0E19 Flow-Momentum \u0E40\u0E02\u0E49\u0E32\u0E43\u0E19\u0E01\u0E32\u0E23\u0E08\u0E31\u0E14\u0E2D\u0E31\u0E19\u0E14\u0E31\u0E1A 2 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E2E\u0E32\u0E19\u0E2D\u0E22\u0E42\u0E14\u0E22\u0E22\u0E31\u0E07\u0E04\u0E07\u0E04\u0E27\u0E32\u0E21\u0E41\u0E21\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E27\u0E34\u0E48\u0E07/\u0E23\u0E39\u0E14 3 \u0E15\u0E31\u0E27\u0E40\u0E14\u0E34\u0E21"
        },
        {
          title: "\u0E08\u0E38\u0E14\u0E1A\u0E2D\u0E14\u0E17\u0E35\u0E48 4 (HIGH): \u0E04\u0E31\u0E14\u0E40\u0E01\u0E13\u0E11\u0E4C Mean-Reversion (Gap 3\u20134 PLAY) + Sub-Random Guard \u0E43\u0E19\u0E2B\u0E27\u0E22\u0E2D\u0E37\u0E48\u0E19",
          severity: "HIGH",
          cause: "\u0E2B\u0E27\u0E22\u0E2D\u0E37\u0E48\u0E19 (\u0E25\u0E32\u0E27/\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C/\u0E44\u0E17\u0E22/\u0E18\u0E01\u0E2A) \u0E21\u0E35\u0E08\u0E38\u0E14\u0E1E\u0E35\u0E04 PLAY \u0E17\u0E35\u0E48 Gap 3\u20134 (50\u201354%) \u0E2A\u0E48\u0E27\u0E19 Gap 5 \u0E40\u0E2B\u0E25\u0E37\u0E2D 25% \u0E41\u0E25\u0E30\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19\u0E1F\u0E2D\u0E23\u0E4C\u0E21\u0E23\u0E27\u0E21\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 35%",
          fixApplied: `\u0E04\u0E07\u0E2A\u0E32\u0E22 Mean-Reversion V6.0 \u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E25\u0E32\u0E27/\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C/\u0E44\u0E17\u0E22/\u0E18\u0E01\u0E2A/\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19 (\u0E25\u0E32\u0E27 57.1%, \u0E18\u0E01\u0E2A PLAY 80%) \u0E41\u0E25\u0E30\u0E1A\u0E31\u0E07\u0E04\u0E31\u0E1A SKIP_DRAW \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1F\u0E2D\u0E23\u0E4C\u0E21\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 35%`
        }
      ],
      guaranteedRules: [
        `\u0E01\u0E0E\u0E02\u0E49\u0E2D 1 (\u0E40\u0E0A\u0E37\u0E48\u0E2D Signal Gate \u0E01\u0E48\u0E2D\u0E19\u0E27\u0E32\u0E07\u0E40\u0E07\u0E34\u0E19): \u0E23\u0E2D\u0E1A ${upcoming.drawDateThai} \u0E2A\u0E16\u0E32\u0E19\u0E30\u0E04\u0E37\u0E2D "${singleDigit19Door.signalActionLabel}" \u2014 \u0E16\u0E49\u0E32\u0E40\u0E1B\u0E47\u0E19 \u{1F534} SKIP \u0E2B\u0E23\u0E37\u0E2D \u23F8\uFE0F COOL-DOWN \u0E2B\u0E49\u0E32\u0E21\u0E1D\u0E37\u0E19\u0E41\u0E17\u0E07\u0E40\u0E14\u0E47\u0E14\u0E02\u0E32\u0E14`,
        `\u0E01\u0E0E\u0E02\u0E49\u0E2D 2 (\u0E42\u0E1B\u0E23\u0E48\u0E07\u0E43\u0E2A 2 \u0E0A\u0E48\u0E27\u0E07\u0E40\u0E27\u0E25\u0E32): 12 \u0E07\u0E27\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E23\u0E39\u0E14\u0E15\u0E31\u0E27\u0E40\u0E14\u0E35\u0E22\u0E27\u0E40\u0E02\u0E49\u0E32 ${singleDigit19Door.last12HitDraws}/${singleDigit19Door.last12Tested} (${singleDigit19Door.last12HitRatePercent}%) | ${isCoolDown ? "\u23F8\uFE0F \u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E42\u0E2B\u0E21\u0E14 COOL-DOWN (\u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E1C\u0E25\u0E40\u0E1A\u0E37\u0E49\u0E2D\u0E07\u0E2B\u0E25\u0E31\u0E07)" : `\u0E04\u0E38\u0E21 2 \u0E15\u0E31\u0E27 (${singleDigit19Door.primaryPick.digit}-${singleDigit19Door.backupPick.digit}) \u0E40\u0E02\u0E49\u0E32 ${singleDigit19Door.last12DualHitDraws}/${singleDigit19Door.last12Tested} (${singleDigit19Door.last12DualRatePercent}%)`} | 35 \u0E07\u0E27\u0E14\u0E23\u0E2D\u0E1A PLAY \u0E40\u0E02\u0E49\u0E32 ${singleDigit19Door.gatedHitRatePercent}%`,
        `\u0E01\u0E0E\u0E02\u0E49\u0E2D 3 (\u0E40\u0E14\u0E34\u0E19\u0E40\u0E07\u0E34\u0E19\u0E04\u0E07\u0E17\u0E35\u0E48 Flat Bet): \u0E41\u0E21\u0E49 V6.0 \u0E08\u0E30\u0E04\u0E38\u0E21 Max Miss \u0E44\u0E27\u0E49\u0E17\u0E35\u0E48 ${singleDigit19Door.maxMissStreak} \u0E07\u0E27\u0E14 \u0E41\u0E15\u0E48\u0E2B\u0E49\u0E32\u0E21\u0E17\u0E1A\u0E21\u0E32\u0E23\u0E4C\u0E15\u0E34\u0E07\u0E40\u0E01\u0E25\u0E40\u0E14\u0E47\u0E14\u0E02\u0E32\u0E14 \u0E43\u0E2B\u0E49\u0E40\u0E14\u0E34\u0E19\u0E40\u0E07\u0E34\u0E19\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19\u0E17\u0E38\u0E01\u0E44\u0E21\u0E49`
      ]
    }
  };
  const threeDigitConviction = {
    mainPick: main3D,
    confidenceScore: calibratedConfidence,
    positionBreakdown: {
      hundreds: {
        digit: String(hDigit),
        reason: `\u0E2B\u0E25\u0E31\u0E01\u0E23\u0E49\u0E2D\u0E22\u0E04\u0E49\u0E32\u0E07 ${hLastSeen[hDigit]} \u0E07\u0E27\u0E14 \u2022 V5 Positional = ${Math.round(v3.hundredScores[hDigit])}`
      },
      tens: {
        digit: String(tDigit),
        reason: `\u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E34\u0E1A\u0E04\u0E49\u0E32\u0E07 ${tLastSeen[tDigit]} \u0E07\u0E27\u0E14 \u2022 V5 Positional = ${Math.round(v3.tenScores[tDigit])}`
      },
      units: {
        digit: String(uDigit),
        reason: `\u0E2B\u0E25\u0E31\u0E01\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E04\u0E49\u0E32\u0E07 ${uLastSeen[uDigit]} \u0E07\u0E27\u0E14 \u2022 \u0E1C\u0E25\u0E23\u0E27\u0E21 ${main3D} = ${hDigit + tDigit + uDigit}`
      }
    },
    supportingPicks: coreSets13.slice(1, 5),
    permutations6,
    wheeling4Digits: core4.map(String),
    wheeling4Sets: w4Sets,
    wheeling5Digits: core5.map(String),
    wheeling5Sets: w5Sets,
    wheeling6Digits: core6.map(String),
    wheeling15Sets: all15Sets,
    doubleShieldSets,
    fifteenSetsPortfolio: {
      tier1Gold,
      tier2Silver,
      tier3Shield,
      all15Sets,
      doubleShieldSets,
      budgetBaht: 150,
      payoutBaht: 8500,
      netProfitBaht: 8350,
      roiPercentage: 5566,
      coverageAdvantage: `\u0E1E\u0E2D\u0E23\u0E4C\u0E15 15 \u0E0A\u0E38\u0E14 V5 (13 \u0E0A\u0E38\u0E14\u0E2B\u0E25\u0E31\u0E01\u0E08\u0E32\u0E01\u0E41\u0E01\u0E19 ${core7String(rankedDigits)} + 2 \u0E40\u0E01\u0E23\u0E32\u0E30\u0E01\u0E31\u0E19\u0E40\u0E1A\u0E34\u0E49\u0E25 ${doubleShieldSets.join(", ")}) Backtest 35 \u0E07\u0E27\u0E14 \u0E42\u0E15\u0E4A\u0E14\u0E40\u0E02\u0E49\u0E32 ${backtestReport.toad15Rate}% / \u0E15\u0E23\u0E07 ${backtestReport.direct15Rate}%`
    },
    derivedTwoDigits: {
      top: derivedTop2,
      bottom: derivedBottom2,
      topList: twoTopList,
      bottomList: twoBottomList
    },
    fourDigitJackpot: main4D,
    fourDigitJackpotSupporting: supporting4D,
    totalSum: hDigit + tDigit + uDigit,
    animalLink: animalPrimary,
    animalBackup: animalSecondary,
    strategyReason: isCoolDown ? `\u23F8\uFE0F COOL-DOWN (\u0E1E\u0E31\u0E01\u0E14\u0E39\u0E40\u0E0A\u0E34\u0E07 - \u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E01\u0E31\u0E19 2 \u0E23\u0E2D\u0E1A): \u0E23\u0E30\u0E1A\u0E1A Circuit Breaker \u0E02\u0E2D\u0E07 ${cfg.name} \u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A${upcoming.drawDateThai} \u0E01\u0E33\u0E25\u0E31\u0E07\u0E17\u0E33\u0E07\u0E32\u0E19 \u0E08\u0E36\u0E07\u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27 \u0E41\u0E25\u0E30\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E1C\u0E25\u0E40\u0E1A\u0E37\u0E49\u0E2D\u0E07\u0E2B\u0E25\u0E31\u0E07\u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E23\u0E2D\u0E1A PLAY \u0E08\u0E30\u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E40\u0E02\u0E49\u0E32\u0E40\u0E1B\u0E49\u0E32\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 1 \u0E23\u0E2D\u0E1A` : `Engine V6.0 [${cfg.name}] (${lotteryType === "hanoi" ? "Hanoi Flow-Momentum + C10 Gate" : "Sweet-Spot Gap 3\u20134 + Sub-Random Guard"}): \u0E23\u0E39\u0E14 19 \u0E1B\u0E23\u0E30\u0E15\u0E39\u0E40\u0E19\u0E49\u0E19 "${singleDigit19Door.primaryPick.digit}" (\u0E01\u0E31\u0E19 "${singleDigit19Door.backupPick.digit}") \u2022 ${singleDigit19Door.signalActionLabel} \u2022 2 \u0E15\u0E31\u0E27\u0E1A\u0E19 (${twoTopList.slice(0, 5).join(", ")}) \u2022 2 \u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07\u0E2A\u0E39\u0E15\u0E23\u0E40\u0E09\u0E1E\u0E32\u0E30 (${twoBottomList.slice(0, 4).join(", ")}) \u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A${upcoming.drawDateThai}`
  };
  return {
    lotteryType,
    totalDraws,
    double3DRatePercent,
    targetDayOfWeek: targetDay,
    targetDayThai: targetDaySpec.dayThai,
    overallDigitFrequencies,
    positionFrequencies: {
      thousands: formatDigitStats(thousandsCounts, Math.max(1, full4DDrawsCount)),
      hundreds: formatDigitStats(hundredsCounts, totalDraws),
      tens: formatDigitStats(tensCounts, totalDraws),
      units: formatDigitStats(unitsCounts, totalDraws)
    },
    hotDigits,
    recommendedRunDigits,
    coldDigits,
    flowDigits,
    killDigits,
    topTwoDigitPairs,
    oddEvenRatio: {
      odd: oddCount,
      even: evenCount,
      oddPercent: totalDigitsSampled > 0 ? Math.round(oddCount / totalDigitsSampled * 100) : 50
    },
    highLowRatio: {
      high: highCount,
      low: lowCount,
      highPercent: totalDigitsSampled > 0 ? Math.round(highCount / totalDigitsSampled * 100) : 50
    },
    dayStats,
    topAnimals,
    averageSum4Digits: full4DDrawsCount > 0 ? Math.round(totalSum4D / full4DDrawsCount) : 18,
    commonSumRange: "8 - 21",
    threeDigitConviction,
    fourDigitConviction,
    dataSources,
    backtestReport,
    singleDigit19Door
  };
}
function core7String(ranked) {
  return ranked.slice(0, 7).join("-");
}

// src/utils/liveResultFetcher.ts
var THAI_MONTHS6 = [
  "\u0E21\u0E01\u0E23\u0E32\u0E04\u0E21",
  "\u0E01\u0E38\u0E21\u0E20\u0E32\u0E1E\u0E31\u0E19\u0E18\u0E4C",
  "\u0E21\u0E35\u0E19\u0E32\u0E04\u0E21",
  "\u0E40\u0E21\u0E29\u0E32\u0E22\u0E19",
  "\u0E1E\u0E24\u0E29\u0E20\u0E32\u0E04\u0E21",
  "\u0E21\u0E34\u0E16\u0E38\u0E19\u0E32\u0E22\u0E19",
  "\u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21",
  "\u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21",
  "\u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19",
  "\u0E15\u0E38\u0E25\u0E32\u0E04\u0E21",
  "\u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19",
  "\u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21"
];
var SHORT_THAI_MONTHS = {
  "\u0E21.\u0E04.": 1,
  "\u0E01.\u0E1E.": 2,
  "\u0E21\u0E35.\u0E04.": 3,
  "\u0E40\u0E21.\u0E22.": 4,
  "\u0E1E.\u0E04.": 5,
  "\u0E21\u0E34.\u0E22.": 6,
  "\u0E01.\u0E04.": 7,
  "\u0E2A.\u0E04.": 8,
  "\u0E01.\u0E22.": 9,
  "\u0E15.\u0E04.": 10,
  "\u0E1E.\u0E22.": 11,
  "\u0E18.\u0E04.": 12
};
var WEEKDAY_META = {
  0: { en: "Sunday", th: "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C", shortTh: "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C" },
  1: { en: "Monday", th: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C", shortTh: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C" },
  2: { en: "Tuesday", th: "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23", shortTh: "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23" },
  3: { en: "Wednesday", th: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18", shortTh: "\u0E1E\u0E38\u0E18" },
  4: { en: "Thursday", th: "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35", shortTh: "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35" },
  5: { en: "Friday", th: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C", shortTh: "\u0E28\u0E38\u0E01\u0E23\u0E4C" },
  6: { en: "Saturday", th: "\u0E27\u0E31\u0E19\u0E40\u0E2A\u0E32\u0E23\u0E4C", shortTh: "\u0E40\u0E2A\u0E32\u0E23\u0E4C" }
};
function getBangkokTodayIso() {
  const bkk = new Date(Date.now() + 7 * 60 * 60 * 1e3);
  return bkk.toISOString().slice(0, 10);
}
function resolveDateMeta(drawDate) {
  const [y, m, d] = drawDate.split("-").map((n) => parseInt(n, 10));
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const meta = WEEKDAY_META[dt.getUTCDay()] || WEEKDAY_META[3];
  return {
    drawDateThai: `${meta.shortTh} ${d} ${THAI_MONTHS6[(m || 1) - 1] || "\u0E21\u0E01\u0E23\u0E32\u0E04\u0E21"} ${y + 543}`,
    dayOfWeek: meta.en,
    dayOfWeekThai: meta.th
  };
}
function lookupAnimalName(twoDigitsTop) {
  for (const [, a] of Object.entries(LAO_ANIMALS)) {
    if (a.numbers.includes(twoDigitsTop)) {
      return a.name;
    }
  }
  return void 0;
}
async function fetchTextWithTimeout(url, timeoutMs = 7e3, extraHeaders = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "th-TH,th;q=0.9,en;q=0.8",
        ...extraHeaders
      }
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}
function getRecentBangkokIsoDates(daysBack) {
  const out = [];
  const baseMs = Date.now() + 7 * 60 * 60 * 1e3;
  for (let i = 0; i < daysBack; i++) {
    out.push(new Date(baseMs - i * 864e5).toISOString().slice(0, 10));
  }
  return out;
}
async function fetchLiveLaoResults() {
  const sourceName = "Sanook \u0E15\u0E23\u0E27\u0E08\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27";
  const todayIso = getBangkokTodayIso();
  try {
    const tagUrl = "https://www.sanook.com/news/tag/%E0%B8%AB%E0%B8%A7%E0%B8%A2%E0%B8%A5%E0%B8%B2%E0%B8%A7/";
    const tagHtml = await fetchTextWithTimeout(tagUrl, 4500);
    const links = Array.from(
      new Set(
        Array.from(tagHtml.matchAll(/href="(https:\/\/www\.sanook\.com\/news\/\d+\/?)"/g)).map((m) => m[1])
      )
    ).slice(0, 8);
    const parsedByDate = /* @__PURE__ */ new Map();
    const htmlPages = await Promise.all(
      links.map((url) => fetchTextWithTimeout(url, 4500).catch(() => null))
    );
    for (const html of htmlPages) {
      if (!html) continue;
      const txt = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
      const re = /ผลหวยลาว(?:วันนี้|งวด)?\s*(\d{1,2})\/(\d{1,2})\/(\d{2,4})\s*(?:ออกอะไรบ้าง)?\s*เลข\s*6\s*ตัว\s*[:：]?\s*(\d{6})/g;
      let m;
      while ((m = re.exec(txt)) !== null) {
        const dd = m[1].padStart(2, "0");
        const mm = m[2].padStart(2, "0");
        let y = parseInt(m[3], 10);
        if (y < 100) y = 2500 + y - 543;
        else if (y > 2400) y -= 543;
        const iso = `${y}-${mm}-${dd}`;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso > todayIso) continue;
        const sixDigits = m[4];
        if (!/^\d{6}$/.test(sixDigits) || parsedByDate.has(iso)) continue;
        const meta = resolveDateMeta(iso);
        const fourDigits = sixDigits.slice(-4);
        const threeDigitsTop = sixDigits.slice(-3);
        const twoDigitsTop = sixDigits.slice(-2);
        const twoDigitsBottom = sixDigits.slice(2, 4);
        const animalName = lookupAnimalName(twoDigitsTop);
        parsedByDate.set(iso, {
          id: `lao-${iso}`,
          drawDate: iso,
          drawDateThai: meta.drawDateThai,
          dayOfWeek: meta.dayOfWeek,
          dayOfWeekThai: meta.dayOfWeekThai,
          sixDigits,
          fourDigits,
          threeDigitsTop,
          twoDigitsTop,
          twoDigitsBottom,
          animalName,
          animalNumber: twoDigitsTop
        });
      }
    }
    const fetchedDraws = Array.from(parsedByDate.values()).sort(
      (a, b) => b.drawDate.localeCompare(a.drawDate)
    );
    return { lotteryType: "lao", sourceName, fetchedDraws, ok: fetchedDraws.length > 0 };
  } catch (err) {
    return {
      lotteryType: "lao",
      sourceName,
      fetchedDraws: [],
      ok: false,
      error: err?.message || "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E1C\u0E25\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27\u0E44\u0E14\u0E49"
    };
  }
}
async function fetchLiveHanoiResults() {
  const sourceName = "XSKT \u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21/\u0E2E\u0E32\u0E19\u0E2D\u0E22\u0E1B\u0E01\u0E15\u0E34 (Official XSMB)";
  const todayIso = getBangkokTodayIso();
  try {
    const parsedByDate = /* @__PURE__ */ new Map();
    try {
      const rss = await fetchTextWithTimeout("https://xskt.com.vn/rss-feed/mien-bac-xsmb.rss", 4500);
      const itemRe = /<item>([\s\S]*?)<\/item>/g;
      let im;
      while ((im = itemRe.exec(rss)) !== null) {
        const block = im[1];
        const linkM = block.match(/ngay-(\d{2})-(\d{2})-(\d{4})/);
        const descM = block.match(/<description>([\s\S]*?)<\/description>/);
        if (!linkM || !descM) continue;
        const iso = `${linkM[3]}-${linkM[2]}-${linkM[1]}`;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso > todayIso || parsedByDate.has(iso)) continue;
        const desc = descM[1].replace(/\s+/g, " ");
        const numM = desc.match(/ĐB:\s*(\d{5})\s*1:\s*(\d{5})/);
        if (!numM) continue;
        const fiveDigits = numM[1];
        const prize1 = numM[2];
        const meta = resolveDateMeta(iso);
        parsedByDate.set(iso, {
          id: `hanoi-${iso}`,
          drawDate: iso,
          drawDateThai: meta.drawDateThai,
          dayOfWeek: meta.dayOfWeek,
          dayOfWeekThai: meta.dayOfWeekThai,
          sixDigits: fiveDigits,
          fourDigits: fiveDigits.slice(-4),
          threeDigitsTop: fiveDigits.slice(-3),
          twoDigitsTop: fiveDigits.slice(-2),
          twoDigitsBottom: prize1.slice(-2)
        });
      }
    } catch {
    }
    if (parsedByDate.size < 8) {
      const html = await fetchTextWithTimeout("https://xskt.com.vn/xsmb", 4500).catch(() => "");
      if (html) {
        const blocks = html.split(/<table class="result"/i).slice(1);
        for (const b of blocks) {
          const dm = b.match(/ngay\s+(\d{2})-(\d{2})-(\d{4})/i) || b.match(/thu-do\/(\d{2})-(\d{2})-(\d{4})/i);
          const dbm = b.match(/Giải ĐB[\s\S]{0,80}?<em>(\d{5})<\/em>/i);
          const g1m = b.match(/Giải nhất[\s\S]{0,80}?<p>(\d{5})<\/p>/i);
          if (!dm || !dbm || !g1m) continue;
          const iso = `${dm[3]}-${dm[2]}-${dm[1]}`;
          if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso > todayIso || parsedByDate.has(iso)) continue;
          const fiveDigits = dbm[1];
          const prize1 = g1m[1];
          const meta = resolveDateMeta(iso);
          parsedByDate.set(iso, {
            id: `hanoi-${iso}`,
            drawDate: iso,
            drawDateThai: meta.drawDateThai,
            dayOfWeek: meta.dayOfWeek,
            dayOfWeekThai: meta.dayOfWeekThai,
            sixDigits: fiveDigits,
            fourDigits: fiveDigits.slice(-4),
            threeDigitsTop: fiveDigits.slice(-3),
            twoDigitsTop: fiveDigits.slice(-2),
            twoDigitsBottom: prize1.slice(-2)
          });
        }
      }
    }
    const recent8 = getRecentBangkokIsoDates(8);
    const missingDates = recent8.filter((iso) => !parsedByDate.has(iso)).slice(0, 3);
    if (missingDates.length > 0) {
      const dayPages = await Promise.all(
        missingDates.map((iso) => {
          const [y, m, d] = iso.split("-");
          return fetchTextWithTimeout(`https://xskt.com.vn/xsmb/ngay-${d}-${m}-${y}`, 4e3).then((html) => ({ iso, html })).catch(() => null);
        })
      );
      for (const item of dayPages) {
        if (!item?.html || parsedByDate.has(item.iso)) continue;
        const dbm = item.html.match(/Giải ĐB[\s\S]{0,80}?<em>(\d{5})<\/em>/i);
        const g1m = item.html.match(/Giải nhất[\s\S]{0,80}?<p>(\d{5})<\/p>/i);
        if (!dbm || !g1m) continue;
        const fiveDigits = dbm[1];
        const prize1 = g1m[1];
        const meta = resolveDateMeta(item.iso);
        parsedByDate.set(item.iso, {
          id: `hanoi-${item.iso}`,
          drawDate: item.iso,
          drawDateThai: meta.drawDateThai,
          dayOfWeek: meta.dayOfWeek,
          dayOfWeekThai: meta.dayOfWeekThai,
          sixDigits: fiveDigits,
          fourDigits: fiveDigits.slice(-4),
          threeDigitsTop: fiveDigits.slice(-3),
          twoDigitsTop: fiveDigits.slice(-2),
          twoDigitsBottom: prize1.slice(-2)
        });
      }
    }
    const fetchedDraws = Array.from(parsedByDate.values()).sort(
      (a, b) => b.drawDate.localeCompare(a.drawDate)
    );
    return { lotteryType: "hanoi", sourceName, fetchedDraws, ok: fetchedDraws.length > 0 };
  } catch (err) {
    return {
      lotteryType: "hanoi",
      sourceName,
      fetchedDraws: [],
      ok: false,
      error: err?.message || "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E1C\u0E25\u0E2B\u0E27\u0E22\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21/\u0E2E\u0E32\u0E19\u0E2D\u0E22\u0E44\u0E14\u0E49"
    };
  }
}
function parseMagnumDrawsFromText(txt, todayIso, parsedByDate) {
  const magnumPatterns = [
    /Magnum 4D\s+(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(\d{2})-(\d{2})-(\d{4})[\s\S]{0,180}?1st Prize\s+(\d{4})\s+2nd Prize\s+(\d{4})/gi,
    /Magnum 4D\s+(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(\d{2})-(\d{2})-(\d{4})\s+\d+\/\d+\s+(\d{4})\s+(\d{4})\s+\d{4}/gi
  ];
  for (const re of magnumPatterns) {
    let m;
    while ((m = re.exec(txt)) !== null) {
      const iso = `${m[3]}-${m[2]}-${m[1]}`;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso > todayIso || parsedByDate.has(iso)) continue;
      const prize1 = m[4];
      const prize2 = m[5];
      const meta = resolveDateMeta(iso);
      parsedByDate.set(iso, {
        id: `malay-${iso}`,
        drawDate: iso,
        drawDateThai: meta.drawDateThai,
        dayOfWeek: meta.dayOfWeek,
        dayOfWeekThai: meta.dayOfWeekThai,
        sixDigits: prize1,
        fourDigits: prize1,
        threeDigitsTop: prize1.slice(-3),
        twoDigitsTop: prize1.slice(-2),
        twoDigitsBottom: prize2.slice(-2)
      });
    }
  }
}
async function fetchLiveMalayResults() {
  const sourceName = "4D88 Magnum 4D Live";
  const todayIso = getBangkokTodayIso();
  try {
    const html = await fetchTextWithTimeout("https://www.4d88.com/", 4500);
    const cleanHtml = (raw) => raw.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/&nbsp;/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    const parsedByDate = /* @__PURE__ */ new Map();
    parseMagnumDrawsFromText(cleanHtml(html), todayIso, parsedByDate);
    const recentMalayDates = getRecentBangkokIsoDates(10).filter((iso) => {
      const dow = (/* @__PURE__ */ new Date(`${iso}T00:00:00Z`)).getUTCDay();
      return (dow === 0 || dow === 3 || dow === 6) && !parsedByDate.has(iso);
    }).slice(0, 3);
    if (recentMalayDates.length > 0) {
      const histPages = await Promise.all(
        recentMalayDates.map(
          (iso) => fetchTextWithTimeout(`https://app.4d88.asia/history/date?d=${iso}&mode=web`, 4e3).catch(() => "")
        )
      );
      for (const hPage of histPages) {
        if (!hPage) continue;
        parseMagnumDrawsFromText(cleanHtml(hPage), todayIso, parsedByDate);
      }
    }
    const fetchedDraws = Array.from(parsedByDate.values()).sort(
      (a, b) => b.drawDate.localeCompare(a.drawDate)
    );
    if (fetchedDraws.length === 0) {
      return { lotteryType: "malay", sourceName, fetchedDraws: [], ok: false, error: "\u0E1C\u0E25 Magnum 4D \u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E2D\u0E2D\u0E01\u0E2B\u0E23\u0E37\u0E2D\u0E01\u0E33\u0E25\u0E31\u0E07\u0E23\u0E2D\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15" };
    }
    return { lotteryType: "malay", sourceName, fetchedDraws, ok: true };
  } catch (err) {
    return {
      lotteryType: "malay",
      sourceName,
      fetchedDraws: [],
      ok: false,
      error: err?.message || "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E1C\u0E25\u0E2B\u0E27\u0E22\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C\u0E44\u0E14\u0E49"
    };
  }
}
async function fetchLiveThaiResults() {
  const sourceName = "Sanook \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E25\u0E32\u0E01\u0E01\u0E34\u0E19\u0E41\u0E1A\u0E48\u0E07\u0E23\u0E31\u0E10\u0E1A\u0E32\u0E25";
  const todayIso = getBangkokTodayIso();
  try {
    const archiveHtml = await fetchTextWithTimeout("https://news.sanook.com/lotto/archive/", 4500);
    const checkUrls = Array.from(
      new Set(
        Array.from(archiveHtml.matchAll(/https:\/\/news\.sanook\.com\/lotto\/check\/(\d{8})\//g)).map((m) => m[0])
      )
    ).slice(0, 3);
    const htmlPages = await Promise.all(
      checkUrls.map((url) => fetchTextWithTimeout(url, 4500).catch(() => null))
    );
    const parsedByDate = /* @__PURE__ */ new Map();
    for (let i = 0; i < checkUrls.length; i++) {
      const html = htmlPages[i];
      if (!html) continue;
      const dm = checkUrls[i].match(/\/check\/(\d{2})(\d{2})(\d{4})\//);
      if (!dm) continue;
      const adYear = parseInt(dm[3], 10) > 2400 ? parseInt(dm[3], 10) - 543 : parseInt(dm[3], 10);
      const iso = `${adYear}-${dm[2]}-${dm[1]}`;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso > todayIso || parsedByDate.has(iso)) continue;
      const clean = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
      const p1 = clean.match(/รางวัลที่\s*1\s*(?:รางวัลละ\s*[0-9,]+\s*บาท)?\s*(\d{6})/);
      const b2 = clean.match(/เลขท้าย\s*2\s*ตัว\s*(?:1\s*รางวัลๆละ\s*[0-9,]+\s*บาท)?\s*(\d{2})/);
      if (!p1 || !b2) continue;
      const sixDigits = p1[1];
      const twoDigitsBottom = b2[1];
      const meta = resolveDateMeta(iso);
      parsedByDate.set(iso, {
        id: `thai-${iso}`,
        drawDate: iso,
        drawDateThai: meta.drawDateThai,
        dayOfWeek: meta.dayOfWeek,
        dayOfWeekThai: meta.dayOfWeekThai,
        sixDigits,
        fourDigits: sixDigits.slice(-4),
        threeDigitsTop: sixDigits.slice(-3),
        twoDigitsTop: sixDigits.slice(-2),
        twoDigitsBottom
      });
    }
    const fetchedDraws = Array.from(parsedByDate.values()).sort(
      (a, b) => b.drawDate.localeCompare(a.drawDate)
    );
    return {
      lotteryType: "thai",
      sourceName,
      fetchedDraws,
      ok: fetchedDraws.length > 0,
      error: fetchedDraws.length === 0 ? "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E1C\u0E25\u0E2B\u0E27\u0E22\u0E44\u0E17\u0E22\u0E07\u0E27\u0E14\u0E43\u0E2B\u0E21\u0E48\u0E08\u0E32\u0E01 Sanook" : void 0
    };
  } catch (err) {
    return {
      lotteryType: "thai",
      sourceName,
      fetchedDraws: [],
      ok: false,
      error: err?.message || "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E1C\u0E25\u0E2B\u0E27\u0E22\u0E44\u0E17\u0E22\u0E44\u0E14\u0E49"
    };
  }
}
async function fetchLiveBaacResults() {
  const sourceName = "BAAC \u0E18.\u0E01.\u0E2A. Official";
  const todayIso = getBangkokTodayIso();
  try {
    const html = await fetchTextWithTimeout("https://www.baac.or.th/salak/content-lotto.php", 6e3);
    const normalized = html.replace(/\\"/g, '"');
    let prize1 = "";
    let iso = "";
    const prizeMatch = normalized.match(/"prizeSummary"\s*:\s*(\[[^\]]*\])/);
    const dateOptMatch = normalized.match(/"drawDateOptions"\s*:\s*(\[[^\]]*\])/);
    if (prizeMatch) {
      try {
        const prizeSummary = JSON.parse(prizeMatch[1]);
        const prize1Item = prizeSummary.find((p) => p.id === "1" || p.label && p.label.includes("\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E17\u0E35\u0E48 1"));
        prize1 = (prize1Item?.number || "").replace(/\D/g, "");
      } catch {
      }
    }
    if (dateOptMatch) {
      try {
        const drawDateOptions = JSON.parse(dateOptMatch[1]);
        const latestOpt = drawDateOptions.find((o) => o.value && /^\d{4}-\d{2}-\d{2}$/.test(o.value));
        iso = latestOpt?.value || "";
      } catch {
      }
    }
    if (!prize1) {
      const m1 = normalized.match(/"prizeSummary"[\s\S]{0,200}?"id":"1","number":"(\d{7})"/);
      if (m1) prize1 = m1[1];
    }
    if (!iso) {
      const m2 = normalized.match(/"drawDateOptions"[\s\S]{0,160}?"value":"(\d{4}-\d{2}-\d{2})"/);
      if (m2) iso = m2[1];
    }
    if (!iso || iso > todayIso || prize1.length !== 7) {
      return {
        lotteryType: "baac",
        sourceName,
        fetchedDraws: [],
        ok: false,
        error: "\u0E1C\u0E25\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E2A\u0E25\u0E32\u0E01 \u0E18.\u0E01.\u0E2A. \u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E04\u0E23\u0E1A\u0E16\u0E49\u0E27\u0E19"
      };
    }
    const meta = resolveDateMeta(iso);
    const draw = {
      id: `baac-${iso}`,
      drawDate: iso,
      drawDateThai: meta.drawDateThai,
      dayOfWeek: meta.dayOfWeek,
      dayOfWeekThai: meta.dayOfWeekThai,
      sixDigits: prize1.slice(-6),
      fourDigits: prize1.slice(-4),
      threeDigitsTop: prize1.slice(-3),
      twoDigitsTop: prize1.slice(-2),
      twoDigitsBottom: prize1.slice(2, 4)
    };
    return { lotteryType: "baac", sourceName, fetchedDraws: [draw], ok: true };
  } catch (err) {
    return {
      lotteryType: "baac",
      sourceName,
      fetchedDraws: [],
      ok: false,
      error: err?.message || "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E40\u0E27\u0E47\u0E1A\u0E44\u0E0B\u0E15\u0E4C \u0E18.\u0E01.\u0E2A. \u0E44\u0E14\u0E49"
    };
  }
}
async function fetchLiveGsbResults() {
  const sourceName = "\u0E01\u0E23\u0E38\u0E07\u0E40\u0E17\u0E1E\u0E18\u0E38\u0E23\u0E01\u0E34\u0E08 / \u0E1C\u0E25\u0E2A\u0E25\u0E32\u0E01\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19\u0E1E\u0E34\u0E40\u0E28\u0E29";
  const todayIso = getBangkokTodayIso();
  try {
    const tagUrl = "https://www.bangkokbiznews.com/tags/%E0%B8%AB%E0%B8%A7%E0%B8%A2%E0%B8%AD%E0%B8%AD%E0%B8%A1%E0%B8%AA%E0%B8%B4%E0%B8%99";
    const tagHtml = await fetchTextWithTimeout(tagUrl, 4500, { Referer: "https://www.google.com/" }).catch(() => "");
    const nextM = tagHtml.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!nextM) {
      return {
        lotteryType: "gsb",
        sourceName,
        fetchedDraws: [],
        ok: false,
        error: "\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E1C\u0E25\u0E2A\u0E25\u0E32\u0E01\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19\u0E1E\u0E34\u0E40\u0E28\u0E29\u0E15\u0E34\u0E14\u0E01\u0E32\u0E23\u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27 (\u0E08\u0E30\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E43\u0E19\u0E23\u0E2D\u0E1A\u0E16\u0E31\u0E14\u0E44\u0E1B)"
      };
    }
    const tagData = JSON.parse(nextM[1]);
    const articles = tagData?.props?.pageProps?.articles || [];
    const afternoonOrOtherRegex = /(รอบสอง|รอบบ่าย|ภาคบ่าย|ช่วงบ่าย|14[.:]00|สลากกินแบ่งรัฐบาล|หวยรัฐบาล|ลอตเตอรี่รัฐบาล)/i;
    const candidateUrls = articles.filter((a) => {
      if (!a.link) return false;
      const title = a.title || "";
      return /(ออมสิน|สลากออมสินพิเศษ)/.test(title) && !afternoonOrOtherRegex.test(title);
    }).slice(0, 4).map((a) => a.link.startsWith("http") ? a.link : `https://www.bangkokbiznews.com${a.link}`);
    const pages = await Promise.all(
      candidateUrls.map((u) => fetchTextWithTimeout(u, 4500).catch(() => null))
    );
    const parsedByDate = /* @__PURE__ */ new Map();
    for (const html of pages) {
      if (!html) continue;
      const artM = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
      const artJson = artM ? JSON.parse(artM[1])?.props?.pageProps?.article : null;
      const title = String(artJson?.title || "");
      if (afternoonOrOtherRegex.test(title)) continue;
      const rawBody = String(artJson?.detail || html).replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ");
      if (!/สลากออมสินพิเศษ/.test(title) && !/สลากออมสินพิเศษ/.test(rawBody)) {
        continue;
      }
      const specialIdx = rawBody.search(/ผลสลากออมสินพิเศษ|สลากออมสินพิเศษ/);
      const sectionBody = specialIdx >= 0 ? rawBody.slice(specialIdx) : rawBody;
      const r1 = sectionBody.match(/อันดับที่\s*1[\s\S]{0,180}?(?<!\d)(\d(?:\s?\d){6})(?!\d)/);
      const r2 = sectionBody.match(/อันดับที่\s*2[\s\S]{0,180}?(?<!\d)(\d(?:\s?\d){6})(?!\d)/);
      if (!r1 || !r2) continue;
      const rank1 = r1[1].replace(/\s+/g, "");
      const rank2 = r2[1].replace(/\s+/g, "");
      if (!/^\d{7}$/.test(rank1) || !/^\d{7}$/.test(rank2)) continue;
      let iso = "";
      const slashM = title.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
      const thMonthM = title.match(/(\d{1,2})\s+(ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)\s*(\d{2,4})/);
      if (slashM) {
        const dd = slashM[1].padStart(2, "0");
        const mm = slashM[2].padStart(2, "0");
        let y = parseInt(slashM[3], 10);
        if (y < 100) y = 2500 + y - 543;
        else if (y > 2400) y -= 543;
        iso = `${y}-${mm}-${dd}`;
      } else if (thMonthM && SHORT_THAI_MONTHS[thMonthM[2]]) {
        const dd = thMonthM[1].padStart(2, "0");
        const mm = String(SHORT_THAI_MONTHS[thMonthM[2]]).padStart(2, "0");
        let y = parseInt(thMonthM[3], 10);
        if (y < 100) y = 2500 + y - 543;
        else if (y > 2400) y -= 543;
        iso = `${y}-${mm}-${dd}`;
      } else if (artJson?.published_at) {
        iso = String(artJson.published_at).slice(0, 10);
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso > todayIso || parsedByDate.has(iso)) continue;
      const meta = resolveDateMeta(iso);
      parsedByDate.set(iso, {
        id: `gsb-${iso}`,
        drawDate: iso,
        drawDateThai: meta.drawDateThai,
        dayOfWeek: meta.dayOfWeek,
        dayOfWeekThai: meta.dayOfWeekThai,
        sixDigits: rank1.slice(-6),
        fourDigits: rank1.slice(-4),
        threeDigitsTop: rank1.slice(-3),
        twoDigitsTop: rank1.slice(-2),
        twoDigitsBottom: rank2.slice(-2)
      });
    }
    const fetchedDraws = Array.from(parsedByDate.values()).sort(
      (a, b) => b.drawDate.localeCompare(a.drawDate)
    );
    return {
      lotteryType: "gsb",
      sourceName,
      fetchedDraws,
      ok: fetchedDraws.length > 0,
      error: fetchedDraws.length === 0 ? "\u0E1C\u0E25\u0E2A\u0E25\u0E32\u0E01\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19\u0E1E\u0E34\u0E40\u0E28\u0E29\u0E07\u0E27\u0E14\u0E43\u0E2B\u0E21\u0E48\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E2D\u0E2D\u0E01\u0E2B\u0E23\u0E37\u0E2D\u0E01\u0E33\u0E25\u0E31\u0E07\u0E23\u0E2D\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15 (\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E28\u0E1C\u0E25\u0E04\u0E23\u0E1A 11:10 \u0E19.)" : void 0
    };
  } catch (err) {
    return {
      lotteryType: "gsb",
      sourceName,
      fetchedDraws: [],
      ok: false,
      error: err?.message || "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E1C\u0E25\u0E2A\u0E25\u0E32\u0E01\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19\u0E1E\u0E34\u0E40\u0E28\u0E29\u0E44\u0E14\u0E49"
    };
  }
}
async function fetchLiveResultsByType(type) {
  if (type === "hanoi") return fetchLiveHanoiResults();
  if (type === "malay") return fetchLiveMalayResults();
  if (type === "thai") return fetchLiveThaiResults();
  if (type === "baac") return fetchLiveBaacResults();
  if (type === "gsb") return fetchLiveGsbResults();
  return fetchLiveLaoResults();
}

// src/server/app.ts
import_dotenv.default.config();
var isVercelRuntime = Boolean(process.env.VERCEL);
var SEED_DIR = process.cwd();
var RUNTIME_DIR = isVercelRuntime ? import_os.default.tmpdir() : SEED_DIR;
var app = (0, import_express.default)();
app.use(import_express.default.json({ limit: "10mb" }));
app.use("/api", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
});
function readJsonFile(filename) {
  const runtimePath = import_path.default.join(RUNTIME_DIR, filename);
  const seedPath = import_path.default.join(SEED_DIR, filename);
  for (const candidate of [runtimePath, seedPath]) {
    try {
      if (import_fs.default.existsSync(candidate)) {
        return JSON.parse(import_fs.default.readFileSync(candidate, "utf-8"));
      }
    } catch (e) {
      console.error(`Error reading ${candidate}:`, e);
    }
  }
  return null;
}
function writeJsonFile(filename, data) {
  try {
    const targetPath = import_path.default.join(RUNTIME_DIR, filename);
    import_fs.default.writeFileSync(targetPath, JSON.stringify(data, null, 2), "utf-8");
  } catch (e) {
    console.error(`Error writing ${filename}:`, e);
  }
}
function getGenAIClient() {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  return new import_genai.GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
var CONFIG_FILENAME = ".fb_config.json";
var POSTS_FILENAME = ".fb_posts.json";
var CUSTOM_DRAWS_FILENAMES = {
  lao: ".custom_draws.json",
  hanoi: ".custom_draws_hanoi.json",
  malay: ".custom_draws_malay.json",
  thai: ".custom_draws_thai.json",
  baac: ".custom_draws_baac.json",
  gsb: ".custom_draws_gsb.json"
};
function resolveLotteryType(raw) {
  const s = String(raw || "").toLowerCase().trim();
  if (s === "hanoi") return "hanoi";
  if (s === "malay") return "malay";
  if (s === "thai") return "thai";
  if (s === "baac") return "baac";
  if (s === "gsb") return "gsb";
  return "lao";
}
function getBaseDrawsByType(type) {
  if (type === "hanoi") return HANOI_HISTORICAL_DRAWS;
  if (type === "malay") return MALAY_HISTORICAL_DRAWS;
  if (type === "thai") return THAI_HISTORICAL_DRAWS;
  if (type === "baac") return BAAC_HISTORICAL_DRAWS;
  if (type === "gsb") return GSB_HISTORICAL_DRAWS;
  return HISTORICAL_DRAWS;
}
function loadCustomDrawsByType(type) {
  const parsed = readJsonFile(CUSTOM_DRAWS_FILENAMES[type]);
  return Array.isArray(parsed) ? parsed : [];
}
function saveCustomDrawsByType(type, draws) {
  writeJsonFile(CUSTOM_DRAWS_FILENAMES[type], draws);
}
var customDrawsMap = {
  lao: loadCustomDrawsByType("lao"),
  hanoi: loadCustomDrawsByType("hanoi"),
  malay: loadCustomDrawsByType("malay"),
  thai: loadCustomDrawsByType("thai"),
  baac: loadCustomDrawsByType("baac"),
  gsb: loadCustomDrawsByType("gsb")
};
function getAllDraws(type = "lao") {
  const map = /* @__PURE__ */ new Map();
  for (const d of getBaseDrawsByType(type)) {
    map.set(d.drawDate, d);
  }
  for (const cd of customDrawsMap[type]) {
    map.set(cd.drawDate, cd);
  }
  return Array.from(map.values()).sort((a, b) => b.drawDate.localeCompare(a.drawDate));
}
var LIVE_SOURCE_LABELS = {
  lao: "Sanook \u0E15\u0E23\u0E27\u0E08\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27",
  hanoi: "XSKT \u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21/\u0E2E\u0E32\u0E19\u0E2D\u0E22\u0E1B\u0E01\u0E15\u0E34 (Official XSMB)",
  malay: "4D88 Magnum 4D Live",
  thai: "Sanook \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E25\u0E32\u0E01\u0E01\u0E34\u0E19\u0E41\u0E1A\u0E48\u0E07\u0E23\u0E31\u0E10\u0E1A\u0E32\u0E25",
  baac: "BAAC \u0E18.\u0E01.\u0E2A. Official",
  gsb: "\u0E01\u0E23\u0E38\u0E07\u0E40\u0E17\u0E1E\u0E18\u0E38\u0E23\u0E01\u0E34\u0E08 / \u0E1C\u0E25\u0E2A\u0E25\u0E32\u0E01\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19\u0E1E\u0E34\u0E40\u0E28\u0E29"
};
function createInitialLiveSyncState(type) {
  return {
    lotteryType: type,
    sourceName: LIVE_SOURCE_LABELS[type],
    lastCheckedAt: null,
    lastSyncedAt: null,
    latestLiveDrawDate: null,
    latestLiveNumbers: null,
    addedCount: 0,
    updatedCount: 0,
    lastResultSummary: null,
    lastError: null,
    isSyncing: false
  };
}
var liveSyncState = {
  lao: createInitialLiveSyncState("lao"),
  hanoi: createInitialLiveSyncState("hanoi"),
  malay: createInitialLiveSyncState("malay"),
  thai: createInitialLiveSyncState("thai"),
  baac: createInitialLiveSyncState("baac"),
  gsb: createInitialLiveSyncState("gsb")
};
var LIVE_CHECK_COOLDOWN_MS = 180 * 1e3;
var inFlightSyncPromises = {};
var startupLiveSyncCompleted = false;
function markStartupLiveSyncCompleted() {
  startupLiveSyncCompleted = true;
}
async function syncLotteryFromLiveSource(type, options) {
  const existingFlight = inFlightSyncPromises[type];
  if (existingFlight) {
    return existingFlight;
  }
  const state = liveSyncState[type];
  const cfg = LOTTERY_CONFIGS[type];
  if (!options?.force && state.lastCheckedAt) {
    const elapsed = Date.now() - new Date(state.lastCheckedAt).getTime();
    if (elapsed < LIVE_CHECK_COOLDOWN_MS) {
      return {
        ok: true,
        addedCount: 0,
        updatedCount: 0,
        changedDraws: [],
        message: `\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E1C\u0E25${cfg.shortName}\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E44\u0E1B\u0E41\u0E25\u0E49\u0E27\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E44\u0E21\u0E48\u0E01\u0E35\u0E48\u0E19\u0E32\u0E17\u0E35\u0E17\u0E35\u0E48\u0E1C\u0E48\u0E32\u0E19\u0E21\u0E32`,
        skippedByCooldown: true
      };
    }
  }
  const runPromise = (async () => {
    state.isSyncing = true;
    state.lastCheckedAt = (/* @__PURE__ */ new Date()).toISOString();
    try {
      const outcome = await fetchLiveResultsByType(type);
      state.sourceName = outcome.sourceName;
      if (!outcome.ok || outcome.fetchedDraws.length === 0) {
        state.lastError = outcome.error || "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E1C\u0E25\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E07\u0E27\u0E14\u0E43\u0E2B\u0E21\u0E48\u0E08\u0E32\u0E01\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25";
        const fallbackMsg = `${cfg.flag} ${cfg.shortName}: ${state.lastError}`;
        state.lastResultSummary = fallbackMsg;
        return {
          ok: false,
          addedCount: 0,
          updatedCount: 0,
          changedDraws: [],
          message: fallbackMsg
        };
      }
      const baseMap = /* @__PURE__ */ new Map();
      for (const d of getBaseDrawsByType(type)) baseMap.set(d.drawDate, d);
      const customMap = /* @__PURE__ */ new Map();
      for (const d of customDrawsMap[type]) customMap.set(d.drawDate, d);
      let addedCount = 0;
      let updatedCount = 0;
      const changedDraws = [];
      for (const liveDraw of outcome.fetchedDraws) {
        const existingCustom = customMap.get(liveDraw.drawDate);
        const existingBase = baseMap.get(liveDraw.drawDate);
        const existing = existingCustom || existingBase;
        if (existingCustom && existingCustom.id.startsWith("manual-") && !existingCustom.isPartial) {
          continue;
        }
        if (!existing) {
          customMap.set(liveDraw.drawDate, liveDraw);
          addedCount += 1;
          changedDraws.push(liveDraw);
        } else {
          const wasPartial = Boolean(existing.isPartial);
          const numbersDiffer = existing.sixDigits !== liveDraw.sixDigits || existing.threeDigitsTop !== liveDraw.threeDigitsTop || existing.twoDigitsBottom !== liveDraw.twoDigitsBottom;
          const replacesBaseSeed = !existingCustom && numbersDiffer;
          if ((wasPartial || replacesBaseSeed || existingCustom && numbersDiffer) && !liveDraw.isPartial) {
            customMap.set(liveDraw.drawDate, liveDraw);
            updatedCount += 1;
            changedDraws.push(liveDraw);
          }
        }
      }
      if (addedCount > 0 || updatedCount > 0) {
        customDrawsMap[type] = Array.from(customMap.values()).sort(
          (a, b) => b.drawDate.localeCompare(a.drawDate)
        );
        saveCustomDrawsByType(type, customDrawsMap[type]);
        console.log(
          `[LiveSync] ${cfg.shortName}: added=${addedCount}, updated=${updatedCount} (latest=${outcome.fetchedDraws[0].drawDate} ${outcome.fetchedDraws[0].threeDigitsTop}-${outcome.fetchedDraws[0].twoDigitsBottom})`
        );
      }
      const latest = outcome.fetchedDraws[0];
      state.lastSyncedAt = (/* @__PURE__ */ new Date()).toISOString();
      state.latestLiveDrawDate = latest.drawDate;
      state.latestLiveNumbers = `${latest.sixDigits} (\u0E1A\u0E19 ${latest.threeDigitsTop} / \u0E25\u0E48\u0E32\u0E07 ${latest.twoDigitsBottom})`;
      state.addedCount = addedCount;
      state.updatedCount = updatedCount;
      state.lastError = null;
      const msg = addedCount > 0 || updatedCount > 0 ? `${cfg.flag} \u0E14\u0E36\u0E07\u0E1C\u0E25\u0E08\u0E23\u0E34\u0E07${cfg.shortName}\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08! \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E43\u0E2B\u0E21\u0E48 ${addedCount} \u0E07\u0E27\u0E14, \u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E2A\u0E21\u0E1A\u0E39\u0E23\u0E13\u0E4C ${updatedCount} \u0E07\u0E27\u0E14 (\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 ${latest.drawDateThai}: \u0E1A\u0E19 ${latest.threeDigitsTop} \u0E25\u0E48\u0E32\u0E07 ${latest.twoDigitsBottom})` : `${cfg.flag} \u0E1C\u0E25${cfg.shortName}\u0E40\u0E1B\u0E47\u0E19\u0E1B\u0E31\u0E08\u0E08\u0E38\u0E1A\u0E31\u0E19\u0E41\u0E25\u0E49\u0E27 (\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 ${latest.drawDateThai}: \u0E1A\u0E19 ${latest.threeDigitsTop} \u0E25\u0E48\u0E32\u0E07 ${latest.twoDigitsBottom})`;
      state.lastResultSummary = msg;
      return {
        ok: true,
        addedCount,
        updatedCount,
        changedDraws,
        latestDraw: latest,
        message: msg
      };
    } catch (err) {
      const errMsg = err?.message || "\u0E40\u0E01\u0E34\u0E14\u0E02\u0E49\u0E2D\u0E1C\u0E34\u0E14\u0E1E\u0E25\u0E32\u0E14\u0E43\u0E19\u0E01\u0E32\u0E23\u0E14\u0E36\u0E07\u0E1C\u0E25\u0E08\u0E23\u0E34\u0E07";
      state.lastError = errMsg;
      state.lastResultSummary = errMsg;
      return {
        ok: false,
        addedCount: 0,
        updatedCount: 0,
        changedDraws: [],
        message: errMsg
      };
    } finally {
      state.isSyncing = false;
      delete inFlightSyncPromises[type];
    }
  })();
  inFlightSyncPromises[type] = runPromise;
  return runPromise;
}
async function syncAllLotteriesFromLive(options) {
  const types = options?.types && options.types.length > 0 ? options.types : ALL_LOTTERY_TYPES;
  const results = await Promise.all(types.map((lt) => syncLotteryFromLiveSource(lt, options)));
  if (!options?.types || options.types.length === ALL_LOTTERY_TYPES.length) {
    startupLiveSyncCompleted = true;
  }
  return results;
}
function getBangkokDateParts() {
  const bkk = new Date(Date.now() + 7 * 60 * 60 * 1e3);
  const hh = String(bkk.getUTCHours()).padStart(2, "0");
  const mm = String(bkk.getUTCMinutes()).padStart(2, "0");
  const ss = String(bkk.getUTCSeconds()).padStart(2, "0");
  const todayIso = bkk.toISOString().slice(0, 10);
  return {
    bangkokDate: bkk,
    todayIso,
    bangkokTimeLabel: `${hh}:${mm}:${ss} (Asia/Bangkok GMT+7)`,
    bangkokHHMM: `${hh}:${mm}`,
    dayOfWeek: bkk.getUTCDay(),
    dayOfMonth: bkk.getUTCDate(),
    totalMin: bkk.getUTCHours() * 60 + bkk.getUTCMinutes()
  };
}
var POST_DRAW_FETCH_WINDOWS = {
  gsb: {
    startMin: 11 * 60 + 15,
    // Draw 10:30, full result 11:10 -> auto-fetch 11:20 BKK (days 1 & 16)
    endMin: 13 * 60 + 45,
    // Strictly end before afternoon 14:00 draws so afternoon results never mix
    cronTimeBkk: "11:20 \u0E19. (\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48 1 \u0E41\u0E25\u0E30 16)",
    scheduleNote: "\u0E1C\u0E25\u0E2A\u0E25\u0E32\u0E01\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19\u0E1E\u0E34\u0E40\u0E28\u0E29 (\u0E2D\u0E2D\u0E01 10:30 \u0E19. \u0E1B\u0E23\u0E30\u0E01\u0E32\u0E28\u0E1C\u0E25\u0E04\u0E23\u0E1A 11:10 \u0E19.)"
  },
  baac: {
    startMin: 10 * 60 + 45,
    // Draw 10:30 -> auto-fetch ~10:50 / 11:20 BKK (day 16)
    endMin: 13 * 60 + 45,
    cronTimeBkk: "10:50 \u0E19. (\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48 16)",
    scheduleNote: "\u0E2A\u0E25\u0E32\u0E01 \u0E18.\u0E01.\u0E2A. (\u0E2D\u0E2D\u0E01 10:30 \u0E19.)"
  },
  thai: {
    startMin: 16 * 60 + 10,
    // Draw 15:30 -> auto-fetch 16:15 BKK (days 1 & 16)
    endMin: 19 * 60 + 30,
    cronTimeBkk: "16:15 \u0E19. (\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48 1 \u0E41\u0E25\u0E30 16)",
    scheduleNote: "\u0E2A\u0E25\u0E32\u0E01\u0E01\u0E34\u0E19\u0E41\u0E1A\u0E48\u0E07\u0E23\u0E31\u0E10\u0E1A\u0E32\u0E25\u0E44\u0E17\u0E22 (\u0E2D\u0E2D\u0E01 15:30 \u0E19.)"
  },
  hanoi: {
    startMin: 18 * 60 + 40,
    // Draw 18:30 -> auto-fetch 18:45 BKK (daily)
    endMin: 22 * 60 + 30,
    cronTimeBkk: "18:45 \u0E19. (\u0E17\u0E38\u0E01\u0E27\u0E31\u0E19)",
    scheduleNote: "\u0E2B\u0E27\u0E22\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21/\u0E2E\u0E32\u0E19\u0E2D\u0E22\u0E1B\u0E01\u0E15\u0E34 (\u0E2D\u0E2D\u0E01 18:30 \u0E19.)"
  },
  malay: {
    startMin: 18 * 60 + 40,
    // Draw 18:30 -> auto-fetch 18:45 BKK (Sun/Wed/Sat)
    endMin: 22 * 60 + 30,
    cronTimeBkk: "18:45 \u0E19. (\u0E1E\u0E38\u0E18 \u0E40\u0E2A\u0E32\u0E23\u0E4C \u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C)",
    scheduleNote: "\u0E2B\u0E27\u0E22\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C Magnum 4D (\u0E2D\u0E2D\u0E01 18:30 \u0E19.)"
  },
  lao: {
    startMin: 20 * 60 + 40,
    // Draw 20:30 -> auto-fetch 20:45 BKK (Mon-Fri)
    endMin: 23 * 60 + 30,
    cronTimeBkk: "20:45 \u0E19. (\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C)",
    scheduleNote: "\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27\u0E1E\u0E31\u0E12\u0E19\u0E32 (\u0E2D\u0E2D\u0E01 20:30 \u0E19.)"
  }
};
async function runPostDrawLiveSyncCheck(options) {
  const { bangkokDate, todayIso, totalMin } = getBangkokDateParts();
  const candidates = options?.targetTypes && options.targetTypes.length > 0 ? options.targetTypes : ALL_LOTTERY_TYPES;
  const results = [];
  for (const lt of candidates) {
    const cfg = LOTTERY_CONFIGS[lt];
    if (!options?.force && !isLotteryDrawOnDate(cfg, bangkokDate)) {
      results.push({ lotteryType: lt, skipped: "\u0E44\u0E21\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E27\u0E31\u0E19\u0E2D\u0E2D\u0E01\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25 (Asia/Bangkok GMT+7)" });
      continue;
    }
    const win = POST_DRAW_FETCH_WINDOWS[lt];
    if (!options?.ignoreWindow && !options?.force && (totalMin < win.startMin || totalMin > win.endMin)) {
      results.push({ lotteryType: lt, skipped: `\u0E19\u0E2D\u0E01\u0E0A\u0E48\u0E27\u0E07\u0E40\u0E27\u0E25\u0E32 Auto-Fetch (${win.cronTimeBkk})` });
      continue;
    }
    const latest = getAllDraws(lt)[0];
    const needsTodayUpdate = options?.force || !latest || latest.drawDate < todayIso || Boolean(latest.isPartial);
    if (needsTodayUpdate) {
      const outcome = await syncLotteryFromLiveSource(lt, { force: Boolean(options?.force) });
      results.push({ lotteryType: lt, outcome });
    } else {
      results.push({ lotteryType: lt, skipped: `\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E1C\u0E25\u0E07\u0E27\u0E14 ${todayIso} \u0E04\u0E23\u0E1A\u0E16\u0E49\u0E27\u0E19\u0E41\u0E25\u0E49\u0E27` });
    }
  }
  return results;
}
function loadConfig() {
  const parsed = readJsonFile(CONFIG_FILENAME);
  if (parsed) return parsed;
  return {
    pageId: "",
    pageName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    pageAccessToken: "",
    autoPostEnabled: true,
    daysAhead: 5,
    postingTime: "09:30",
    includeImageCard: true,
    status: "disconnected"
  };
}
function saveConfig(cfg) {
  writeJsonFile(CONFIG_FILENAME, cfg);
}
function loadPosts() {
  let existing = readJsonFile(POSTS_FILENAME);
  if (!Array.isArray(existing)) existing = [];
  const draws = getAllDraws();
  const upcoming = getUpcomingLaoDraw(/* @__PURE__ */ new Date(), 5, draws);
  const stats = computeComprehensiveStats(draws);
  const conv3D = stats.threeDigitConviction;
  const conv4D = stats.fourDigitConviction;
  const single19 = stats.singleDigit19Door;
  const mainD = single19.primaryPick.digit;
  const secD = single19.backupPick.digit;
  const top2List = conv3D.derivedTwoDigits.topList || [conv3D.derivedTwoDigits.top];
  const bot2List = conv3D.derivedTwoDigits.bottomList || [conv3D.derivedTwoDigits.bottom];
  const hasUpcoming = existing.some((p) => p.drawDate === upcoming.drawDate);
  if (!hasUpcoming) {
    const isCoolDown = single19.signalAction === "COOL_DOWN";
    existing.unshift({
      id: `post-${upcoming.drawDate}`,
      drawDate: upcoming.drawDate,
      drawDateThai: upcoming.drawDateThai,
      scheduledTime: `${upcoming.postScheduledDate}T09:30:00`,
      status: "scheduled",
      content: isCoolDown ? `\u{1F1F1}\u{1F1E6} \u0E1B\u0E23\u0E30\u0E01\u0E32\u0E28\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27\u0E1E\u0E31\u0E12\u0E19\u0E32 \u0E1B\u0E23\u0E30\u0E08\u0E33${upcoming.drawDateThai} \u{1F1F1}\u{1F1E6}
(Engine V6.0 \u2022 ${single19.signalActionLabel})
\u23F8\uFE0F \u0E23\u0E30\u0E1A\u0E1A Circuit Breaker \u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27 \u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07\u0E08\u0E32\u0E01\u0E2A\u0E16\u0E32\u0E19\u0E30 PLAY \u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E19\u0E04\u0E23\u0E1A ${single19.circuitBreaker?.consecutivePlayMisses ?? 2} \u0E23\u0E2D\u0E1A \u0E41\u0E25\u0E30\u0E01\u0E33\u0E25\u0E31\u0E07\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E1C\u0E25\u0E40\u0E1A\u0E37\u0E49\u0E2D\u0E07\u0E2B\u0E25\u0E31\u0E07\u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E08\u0E30\u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E40\u0E02\u0E49\u0E32\u0E40\u0E1B\u0E49\u0E32\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 1 \u0E23\u0E2D\u0E1A
#\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 #\u0E2B\u0E27\u0E22\u0E1E\u0E31\u0E12\u0E19\u0E32 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27` : `\u{1F1F1}\u{1F1E6} \u0E2A\u0E23\u0E38\u0E1B\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27\u0E1E\u0E31\u0E12\u0E19\u0E32 \u0E1B\u0E23\u0E30\u0E08\u0E33${upcoming.drawDateThai} \u{1F1F1}\u{1F1E6}
(Engine V5 \u0E23\u0E39\u0E14 1 \u0E15\u0E31\u0E27 19 \u0E1B\u0E23\u0E30\u0E15\u0E39 \u0E1A\u0E19+\u0E25\u0E48\u0E32\u0E07 \u2022 ${single19.signalActionLabel})
\u{1F4CA} Backtest 35 \u0E07\u0E27\u0E14: ${single19.hitRatePercent}% (PLAY ${single19.gatedHitRatePercent}%) | 12 \u0E07\u0E27\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14: ${single19.last12HitDraws}/${single19.last12Tested} (${single19.last12HitRatePercent}%)

\u{1F525} \u3010 \u0E15\u0E31\u0E27\u0E40\u0E14\u0E35\u0E22\u0E27\u0E40\u0E19\u0E49\u0E19\u0E46 \u0E23\u0E39\u0E14 1 \u0E15\u0E31\u0E27 19 \u0E1B\u0E23\u0E30\u0E15\u0E39 \u0E1A\u0E19+\u0E25\u0E48\u0E32\u0E07 \u3011:  \u2B50 ${mainD} \u2B50  (\u0E04\u0E49\u0E32\u0E07 4 \u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07 ${single19.primaryPick.dueGap4Pos} \u0E07\u0E27\u0E14 \u2022 \u0E04\u0E30\u0E41\u0E19\u0E19 ${single19.primaryPick.score}/100)
\u{1F6E1}\uFE0F \u0E15\u0E31\u0E27\u0E01\u0E31\u0E19\u0E23\u0E2D\u0E07: ${secD} (\u0E04\u0E49\u0E32\u0E07 ${single19.backupPick.dueGap4Pos} \u0E07\u0E27\u0E14)

\u{1F3AF} \u0E40\u0E08\u0E32\u0E30 2 \u0E15\u0E31\u0E27\u0E1A\u0E19 (5 \u0E0A\u0E38\u0E14\u0E04\u0E31\u0E14\u0E1E\u0E34\u0E40\u0E28\u0E29): ${top2List.slice(0, 5).join(" - ")}
\u{1F3AF} \u0E40\u0E08\u0E32\u0E30 2 \u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07 (\u0E40\u0E2D\u0E19\u0E08\u0E34\u0E19\u0E25\u0E48\u0E32\u0E07 V5): ${bot2List.slice(0, 4).join(" - ")}

\u{1F451} \u3010 \u0E1F\u0E31\u0E19\u0E18\u0E07 3 \u0E15\u0E31\u0E27\u0E40\u0E15\u0E47\u0E07 \u0E40\u0E21\u0E47\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27 \u3011:  \u{1F31F} ${conv3D.mainPick} \u{1F31F}
\u{1F48E} \u0E0A\u0E38\u0E14 6 \u0E01\u0E25\u0E31\u0E1A (6 \u0E1B\u0E23\u0E30\u0E15\u0E39\u0E40\u0E15\u0E47\u0E07-\u0E42\u0E15\u0E4A\u0E14): ${conv3D.permutations6.join(" - ")}

\u{1F6E1}\uFE0F \u3010 \u0E1E\u0E2D\u0E23\u0E4C\u0E15 15 \u0E0A\u0E38\u0E14 V5 (13 \u0E0A\u0E38\u0E14\u0E2B\u0E25\u0E31\u0E01 + 2 \u0E40\u0E01\u0E23\u0E32\u0E30\u0E01\u0E31\u0E19\u0E40\u0E1A\u0E34\u0E49\u0E25) \u3011:
\u{1F947} Tier 1 (\u0E40\u0E21\u0E47\u0E14\u0E17\u0E2D\u0E07): ${conv3D.fifteenSetsPortfolio.tier1Gold.join(" - ")}
\u{1F948} Tier 2 (\u0E40\u0E21\u0E47\u0E14\u0E40\u0E07\u0E34\u0E19): ${conv3D.fifteenSetsPortfolio.tier2Silver.join(" - ")}
\u{1F949} Tier 3 (\u0E2B\u0E25\u0E31\u0E01\u0E40\u0E2A\u0E23\u0E34\u0E21 + \u0E01\u0E31\u0E19\u0E40\u0E1A\u0E34\u0E49\u0E25): ${conv3D.fifteenSetsPortfolio.tier3Shield.join(" - ")}

\u2B50 4 \u0E15\u0E31\u0E27\u0E41\u0E08\u0E47\u0E01\u0E1E\u0E2D\u0E15\u0E40\u0E2A\u0E23\u0E34\u0E21: ${conv3D.fourDigitJackpot}
\u{1F409} \u0E19\u0E32\u0E21\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E21\u0E07\u0E04\u0E25: ${conv3D.animalLink.name} (${conv3D.animalLink.number}) / ${conv3D.animalBackup.name} (${conv3D.animalBackup.number})

\u{1F4CC} \u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E04\u0E33\u0E19\u0E27\u0E13\u0E15\u0E32\u0E21\u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E22\u0E49\u0E2D\u0E19\u0E2B\u0E25\u0E31\u0E07 \u0E42\u0E1B\u0E23\u0E14\u0E40\u0E2A\u0E35\u0E48\u0E22\u0E07\u0E42\u0E0A\u0E04\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E21\u0E35\u0E2A\u0E15\u0E34
#\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 #\u0E23\u0E39\u0E1419\u0E1B\u0E23\u0E30\u0E15\u0E39 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 #2\u0E15\u0E31\u0E27\u0E1A\u0E19 #15\u0E0A\u0E38\u0E14\u0E01\u0E31\u0E19\u0E2B\u0E25\u0E38\u0E14 #\u0E2B\u0E27\u0E22\u0E1E\u0E31\u0E12\u0E19\u0E32 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27`,
      highlightNumbers: isCoolDown ? {
        main: "\u23F8\uFE0F",
        secondary: "\u23F8\uFE0F",
        twoDigits: [],
        threeDigits: [],
        fourDigits: []
      } : {
        main: mainD,
        secondary: secD,
        twoDigits: [...top2List.slice(0, 3), ...bot2List.slice(0, 3)],
        threeDigits: [conv3D.mainPick, ...conv3D.supportingPicks],
        fourDigits: [conv3D.fourDigitJackpot, ...conv4D.supportingPicks]
      }
    });
  }
  return existing;
}
function savePosts(posts) {
  writeJsonFile(POSTS_FILENAME, posts);
}
var fbConfig = loadConfig();
var scheduledPosts = loadPosts();
async function runFacebookAutoPostCheck() {
  if (!fbConfig.autoPostEnabled) return;
  const now = /* @__PURE__ */ new Date();
  for (const post of scheduledPosts) {
    if (post.status === "scheduled") {
      const scheduledDate = new Date(post.scheduledTime);
      if (scheduledDate <= now) {
        console.log(`[AutoScheduler] Executing scheduled post for draw ${post.drawDate}...`);
        if (fbConfig.pageId && fbConfig.pageAccessToken && fbConfig.pageAccessToken.length > 20) {
          try {
            const graphUrl = `https://graph.facebook.com/v19.0/${fbConfig.pageId}/feed`;
            const response = await fetch(graphUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                message: post.content,
                access_token: fbConfig.pageAccessToken
              })
            });
            const data = await response.json();
            if (data.id) {
              post.status = "published";
              post.publishedAt = (/* @__PURE__ */ new Date()).toISOString();
              post.facebookPostId = data.id;
            } else {
              post.status = "failed";
              post.errorLog = data.error?.message || "Unknown error";
            }
          } catch (e) {
            post.status = "failed";
            post.errorLog = e.message;
          }
        } else {
          post.status = "published";
          post.publishedAt = (/* @__PURE__ */ new Date()).toISOString();
          post.facebookPostId = `sim_${Date.now()}`;
        }
        savePosts(scheduledPosts);
      }
    }
  }
}
function computeTargetAlertTime(hoursAhead, customAlertTime) {
  if (customAlertTime && /^\d{1,2}:\d{2}$/.test(customAlertTime.trim())) {
    const [hStr, mStr] = customAlertTime.trim().split(":");
    const hour2 = Math.min(23, Math.max(0, parseInt(hStr, 10)));
    const minute = Math.min(59, Math.max(0, parseInt(mStr, 10)));
    return {
      hour: hour2,
      minute,
      label: `${String(hour2).padStart(2, "0")}:${String(minute).padStart(2, "0")} \u0E19.`
    };
  }
  const hour = Math.max(0, 20 - (hoursAhead || 2));
  return {
    hour,
    minute: 30,
    label: `${String(hour).padStart(2, "0")}:30 \u0E19.`
  };
}
app.get("/api/history", async (req, res) => {
  const lotteryType = resolveLotteryType(req.query.type);
  const lastCheck = liveSyncState[lotteryType].lastCheckedAt;
  if (!lastCheck || Date.now() - new Date(lastCheck).getTime() > 15 * 60 * 1e3) {
    if (isVercelRuntime) {
      await Promise.race([
        syncLotteryFromLiveSource(lotteryType),
        new Promise((resolve) => setTimeout(resolve, 5e3))
      ]);
    } else {
      void syncLotteryFromLiveSource(lotteryType);
    }
  }
  const allDraws = getAllDraws(lotteryType);
  res.json({
    success: true,
    lotteryType,
    config: LOTTERY_CONFIGS[lotteryType],
    draws: allDraws,
    data: allDraws,
    animals: lotteryType === "lao" ? LAO_ANIMALS : {},
    syncStatus: liveSyncState[lotteryType]
  });
});
app.post("/api/history/add", (req, res) => {
  const { lotteryType: rawType, drawDate, threeDigitsTop, twoDigitsBottom, fourDigits, sixDigits, animalName } = req.body || {};
  const lotteryType = resolveLotteryType(rawType);
  const cfg = LOTTERY_CONFIGS[lotteryType];
  if (!drawDate || !threeDigitsTop || !/^\d{3}$/.test(String(threeDigitsTop).trim())) {
    return res.status(400).json({
      success: false,
      error: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48\u0E2D\u0E2D\u0E01\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25 (YYYY-MM-DD) \u0E41\u0E25\u0E30\u0E40\u0E25\u0E02\u0E17\u0E49\u0E32\u0E22 3 \u0E15\u0E31\u0E27\u0E43\u0E2B\u0E49\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07 (3 \u0E2B\u0E25\u0E31\u0E01)"
    });
  }
  const t3 = String(threeDigitsTop).trim();
  const clean4 = fourDigits ? String(fourDigits).trim() : "";
  const cleanFull = sixDigits ? String(sixDigits).trim() : "";
  const f4 = /^\d{4}$/.test(clean4) ? clean4 : /^\d{4,7}$/.test(cleanFull) ? cleanFull.slice(-4) : `-${t3}`;
  const s6 = /^\d{4,7}$/.test(cleanFull) ? cleanFull.slice(-6) : /^\d{4}$/.test(f4) ? f4 : `---${t3}`;
  const b2 = twoDigitsBottom && /^\d{2}$/.test(String(twoDigitsBottom).trim()) ? String(twoDigitsBottom).trim() : /^\d{4}$/.test(f4) ? f4.slice(0, 2) : "--";
  const top2 = t3.slice(-2);
  const [y, m, d] = String(drawDate).split("-").map((n) => parseInt(n, 10));
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const dayNum = dt.getUTCDay();
  const thaiMonths = ["\u0E21\u0E01\u0E23\u0E32\u0E04\u0E21", "\u0E01\u0E38\u0E21\u0E20\u0E32\u0E1E\u0E31\u0E19\u0E18\u0E4C", "\u0E21\u0E35\u0E19\u0E32\u0E04\u0E21", "\u0E40\u0E21\u0E29\u0E32\u0E22\u0E19", "\u0E1E\u0E24\u0E29\u0E20\u0E32\u0E04\u0E21", "\u0E21\u0E34\u0E16\u0E38\u0E19\u0E32\u0E22\u0E19", "\u0E01\u0E23\u0E01\u0E0E\u0E32\u0E04\u0E21", "\u0E2A\u0E34\u0E07\u0E2B\u0E32\u0E04\u0E21", "\u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19", "\u0E15\u0E38\u0E25\u0E32\u0E04\u0E21", "\u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19", "\u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21"];
  const weekdayMap = {
    0: { dayOfWeek: "Sunday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C", shortDay: "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C" },
    1: { dayOfWeek: "Monday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C", shortDay: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C" },
    2: { dayOfWeek: "Tuesday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23", shortDay: "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23" },
    3: { dayOfWeek: "Wednesday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18", shortDay: "\u0E1E\u0E38\u0E18" },
    4: { dayOfWeek: "Thursday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35", shortDay: "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35" },
    5: { dayOfWeek: "Friday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C", shortDay: "\u0E28\u0E38\u0E01\u0E23\u0E4C" },
    6: { dayOfWeek: "Saturday", dayOfWeekThai: "\u0E27\u0E31\u0E19\u0E40\u0E2A\u0E32\u0E23\u0E4C", shortDay: "\u0E40\u0E2A\u0E32\u0E23\u0E4C" }
  };
  const { dayOfWeek, dayOfWeekThai, shortDay } = weekdayMap[dayNum] || weekdayMap[3];
  const drawDateThai = `${shortDay} ${d} ${thaiMonths[(m || 1) - 1]} ${y + 543}`;
  const isPartial = !/^\d{4}$/.test(f4) || !/^\d{2}$/.test(b2);
  let resolvedAnimalName = cfg.hasAnimals && animalName ? String(animalName).trim() : "";
  if (cfg.hasAnimals && !resolvedAnimalName) {
    for (const [, a] of Object.entries(LAO_ANIMALS)) {
      if (a.numbers.includes(top2)) {
        resolvedAnimalName = a.name;
        break;
      }
    }
  }
  const newDraw = {
    id: `manual-${lotteryType}-${drawDate}`,
    drawDate: String(drawDate),
    drawDateThai,
    dayOfWeek,
    dayOfWeekThai,
    sixDigits: s6,
    fourDigits: f4,
    threeDigitsTop: t3,
    twoDigitsTop: top2,
    twoDigitsBottom: b2,
    animalName: cfg.hasAnimals ? resolvedAnimalName || void 0 : void 0,
    animalNumber: cfg.hasAnimals ? top2 : void 0,
    isPartial
  };
  customDrawsMap[lotteryType] = [
    newDraw,
    ...customDrawsMap[lotteryType].filter((x) => x.drawDate !== newDraw.drawDate)
  ];
  saveCustomDrawsByType(lotteryType, customDrawsMap[lotteryType]);
  const allDraws = getAllDraws(lotteryType);
  const stats = computeComprehensiveStats(allDraws, /* @__PURE__ */ new Date(), lotteryType);
  const upcoming = getUpcomingLaoDraw(/* @__PURE__ */ new Date(), cfg.defaultDaysAheadPost, allDraws, lotteryType);
  res.json({
    success: true,
    lotteryType,
    message: `\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E1C\u0E25${cfg.shortName} \u0E07\u0E27\u0E14 ${drawDateThai} (${t3}) \u0E41\u0E25\u0E30\u0E04\u0E33\u0E19\u0E27\u0E13\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E07\u0E27\u0E14 ${upcoming.drawDateThai} \u0E43\u0E2B\u0E21\u0E48\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27!`,
    draws: allDraws,
    stats,
    upcoming,
    syncStatus: liveSyncState[lotteryType]
  });
});
app.post("/api/history/sync-live", async (req, res) => {
  const rawType = req.body?.lotteryType || req.query.type;
  const syncAll = req.body?.all === true || req.query.all === "true";
  const lotteryType = resolveLotteryType(rawType);
  const cfg = LOTTERY_CONFIGS[lotteryType];
  if (syncAll) {
    const outcomes = await syncAllLotteriesFromLive({ force: true });
    const draws2 = getAllDraws(lotteryType);
    const stats2 = computeComprehensiveStats(draws2, /* @__PURE__ */ new Date(), lotteryType);
    const upcoming2 = getUpcomingLaoDraw(/* @__PURE__ */ new Date(), cfg.defaultDaysAheadPost, draws2, lotteryType);
    return res.json({
      success: outcomes.some((o) => o.ok),
      lotteryType,
      outcomes,
      message: outcomes.map((o) => o.message).join(" | "),
      draws: draws2,
      stats: stats2,
      upcoming: upcoming2,
      syncStatus: liveSyncState[lotteryType],
      allSyncStatus: liveSyncState
    });
  }
  const outcome = await syncLotteryFromLiveSource(lotteryType, { force: true });
  const draws = getAllDraws(lotteryType);
  const stats = computeComprehensiveStats(draws, /* @__PURE__ */ new Date(), lotteryType);
  const upcoming = getUpcomingLaoDraw(/* @__PURE__ */ new Date(), cfg.defaultDaysAheadPost, draws, lotteryType);
  res.json({
    success: outcome.ok,
    lotteryType,
    addedCount: outcome.addedCount,
    updatedCount: outcome.updatedCount,
    message: outcome.message,
    draws,
    stats,
    upcoming,
    syncStatus: liveSyncState[lotteryType]
  });
});
app.get("/api/stats", async (req, res) => {
  const lotteryType = resolveLotteryType(req.query.type);
  const cfg = LOTTERY_CONFIGS[lotteryType];
  const lastCheck = liveSyncState[lotteryType].lastCheckedAt;
  if (!lastCheck || Date.now() - new Date(lastCheck).getTime() > 5 * 60 * 1e3) {
    if (isVercelRuntime) {
      await Promise.race([
        syncLotteryFromLiveSource(lotteryType),
        new Promise((resolve) => setTimeout(resolve, 5e3))
      ]);
    } else {
      void syncLotteryFromLiveSource(lotteryType);
    }
  }
  const draws = getAllDraws(lotteryType);
  const stats = computeComprehensiveStats(draws, /* @__PURE__ */ new Date(), lotteryType);
  const upcoming = getUpcomingLaoDraw(/* @__PURE__ */ new Date(), cfg.defaultDaysAheadPost, draws, lotteryType);
  res.json({
    success: true,
    lotteryType,
    config: cfg,
    stats,
    upcoming,
    syncStatus: liveSyncState[lotteryType]
  });
});
app.post("/api/ai/analyze", async (req, res) => {
  const { targetDate, customWeights, focusDay, lotteryType: rawType } = req.body || {};
  const lotteryType = resolveLotteryType(rawType || req.query.type);
  const cfg = LOTTERY_CONFIGS[lotteryType];
  const draws = getAllDraws(lotteryType);
  const stats = computeComprehensiveStats(draws, /* @__PURE__ */ new Date(), lotteryType);
  const upcoming = getUpcomingLaoDraw(/* @__PURE__ */ new Date(), cfg.defaultDaysAheadPost, draws, lotteryType);
  const defaultConv3D = stats.threeDigitConviction;
  const defaultConv4D = stats.fourDigitConviction;
  const single19 = stats.singleDigit19Door;
  const mainD = single19.primaryPick.digit;
  const secD = single19.backupPick.digit;
  const thirdD = String(stats.recommendedRunDigits?.[2] ?? stats.hotDigits[2] ?? defaultConv3D.mainPick[2]);
  const buildV3FbPost = (dateLabel, pick3, perms, jackpot4, top2, bot2, d1, d2) => {
    if (single19.signalAction === "COOL_DOWN") {
      return `${cfg.flag} \u0E1B\u0E23\u0E30\u0E01\u0E32\u0E28\u0E2A\u0E16\u0E32\u0E19\u0E30${cfg.name} \u0E1B\u0E23\u0E30\u0E08\u0E33${dateLabel} ${cfg.flag}
(Engine V6.0 Dual-Regime + Circuit Breaker)
\u{1F6A6} \u0E2A\u0E16\u0E32\u0E19\u0E30: ${single19.signalActionLabel}

\u23F8\uFE0F \u0E23\u0E30\u0E1A\u0E1A Circuit Breaker \u0E17\u0E33\u0E07\u0E32\u0E19\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34: \u0E2A\u0E16\u0E32\u0E19\u0E30 PLAY \u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E19\u0E04\u0E23\u0E1A ${single19.circuitBreaker?.consecutivePlayMisses ?? 2} \u0E23\u0E2D\u0E1A \u0E08\u0E36\u0E07\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E23\u0E2D\u0E1A\u0E1B\u0E31\u0E08\u0E08\u0E38\u0E1A\u0E31\u0E19\u0E40\u0E1B\u0E47\u0E19 COOL-DOWN \u0E41\u0E25\u0E30\u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27 \u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E30\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E1C\u0E25\u0E41\u0E25\u0E49\u0E27\u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E40\u0E02\u0E49\u0E32\u0E40\u0E1B\u0E49\u0E32\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 1 \u0E23\u0E2D\u0E1A\u0E08\u0E36\u0E07\u0E08\u0E30\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E15\u0E32\u0E21\u0E1B\u0E01\u0E15\u0E34
${cfg.hashtags}`;
    }
    const shieldList = defaultConv3D.doubleShieldSets || [];
    const animalLine = cfg.hasAnimals ? `
\u{1F409} \u0E19\u0E32\u0E21\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E21\u0E07\u0E04\u0E25: ${defaultConv3D.animalLink.name} (${defaultConv3D.animalLink.number}) / ${defaultConv3D.animalBackup.name} (${defaultConv3D.animalBackup.number})` : "";
    return `${cfg.flag} \u0E2A\u0E23\u0E38\u0E1B\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07${cfg.name} \u0E1B\u0E23\u0E30\u0E08\u0E33${dateLabel} ${cfg.flag}
(Engine V6.0 Dual-Regime \u2022 ${single19.signalActionLabel})
\u{1F4CA} Backtest 35 \u0E07\u0E27\u0E14: ${single19.hitRatePercent}% (PLAY ${single19.gatedHitRatePercent}%) | 12 \u0E07\u0E27\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14: ${single19.last12HitDraws}/${single19.last12Tested} (${single19.last12HitRatePercent}%)

\u{1F525} \u3010 \u0E15\u0E31\u0E27\u0E40\u0E14\u0E35\u0E22\u0E27\u0E40\u0E19\u0E49\u0E19\u0E46 \u0E23\u0E39\u0E14 1 \u0E15\u0E31\u0E27 19 \u0E1B\u0E23\u0E30\u0E15\u0E39 \u0E1A\u0E19+\u0E25\u0E48\u0E32\u0E07 \u3011:  \u2B50 ${d1} \u2B50  (\u0E04\u0E49\u0E32\u0E07 4 \u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07 ${single19.primaryPick.dueGap4Pos} \u0E07\u0E27\u0E14 \u2022 \u0E04\u0E30\u0E41\u0E19\u0E19 ${single19.primaryPick.score}/100)
\u{1F6E1}\uFE0F \u0E15\u0E31\u0E27\u0E01\u0E31\u0E19\u0E23\u0E2D\u0E07: ${d2} (\u0E04\u0E49\u0E32\u0E07 ${single19.backupPick.dueGap4Pos} \u0E07\u0E27\u0E14)

\u{1F3AF} \u0E40\u0E08\u0E32\u0E30 2 \u0E15\u0E31\u0E27\u0E1A\u0E19 (5 \u0E0A\u0E38\u0E14\u0E04\u0E31\u0E14\u0E1E\u0E34\u0E40\u0E28\u0E29): ${top2.slice(0, 5).join(" - ")}
\u{1F3AF} \u0E40\u0E08\u0E32\u0E30 2 \u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07 (\u0E40\u0E2D\u0E19\u0E08\u0E34\u0E19\u0E25\u0E48\u0E32\u0E07 V6.0): ${bot2.slice(0, 4).join(" - ")}

\u{1F451} \u3010 \u0E1F\u0E31\u0E19\u0E18\u0E07 3 \u0E15\u0E31\u0E27\u0E40\u0E15\u0E47\u0E07 \u0E40\u0E21\u0E47\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27 \u3011:  \u{1F31F} ${pick3} \u{1F31F}
\u{1F48E} \u0E0A\u0E38\u0E14 6 \u0E01\u0E25\u0E31\u0E1A (6 \u0E1B\u0E23\u0E30\u0E15\u0E39\u0E40\u0E15\u0E47\u0E07-\u0E42\u0E15\u0E4A\u0E14): ${perms.join(" - ")}

\u{1F6E1}\uFE0F \u3010 \u0E1E\u0E2D\u0E23\u0E4C\u0E15 15 \u0E0A\u0E38\u0E14 V6.0 (13 \u0E0A\u0E38\u0E14\u0E2B\u0E25\u0E31\u0E01 + ${shieldList.length} \u0E40\u0E01\u0E23\u0E32\u0E30\u0E01\u0E31\u0E19\u0E40\u0E1A\u0E34\u0E49\u0E25) \u3011:
\u{1F947} Tier 1 (\u0E40\u0E21\u0E47\u0E14\u0E17\u0E2D\u0E07): ${defaultConv3D.fifteenSetsPortfolio.tier1Gold.join(" - ")}
\u{1F948} Tier 2 (\u0E40\u0E21\u0E47\u0E14\u0E40\u0E07\u0E34\u0E19): ${defaultConv3D.fifteenSetsPortfolio.tier2Silver.join(" - ")}
\u{1F949} Tier 3 (\u0E2B\u0E25\u0E31\u0E01\u0E40\u0E2A\u0E23\u0E34\u0E21 + \u0E01\u0E31\u0E19\u0E40\u0E1A\u0E34\u0E49\u0E25): ${defaultConv3D.fifteenSetsPortfolio.tier3Shield.join(" - ")}

\u2B50 ${cfg.fourDigitsLabel} \u0E41\u0E08\u0E47\u0E01\u0E1E\u0E2D\u0E15\u0E40\u0E2A\u0E23\u0E34\u0E21: ${jackpot4}${animalLine}

\u{1F4CC} \u0E2A\u0E19\u0E31\u0E1A\u0E2A\u0E19\u0E38\u0E19\u0E01\u0E32\u0E23\u0E40\u0E2A\u0E35\u0E48\u0E22\u0E07\u0E42\u0E0A\u0E04\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E21\u0E35\u0E2A\u0E15\u0E34 \u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E19\u0E35\u0E49\u0E04\u0E33\u0E19\u0E27\u0E13\u0E15\u0E32\u0E21\u0E2B\u0E25\u0E31\u0E01\u0E04\u0E13\u0E34\u0E15\u0E28\u0E32\u0E2A\u0E15\u0E23\u0E4C\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E19\u0E48\u0E32\u0E08\u0E30\u0E40\u0E1B\u0E47\u0E19
${cfg.hashtags}`;
  };
  if (single19.signalAction === "COOL_DOWN") {
    const drawDateThai = targetDate || upcoming.drawDateThai;
    const day = focusDay || upcoming.dayOfWeekThai;
    return res.json({
      success: true,
      result: {
        lotteryType,
        targetDrawDate: upcoming.drawDate,
        targetDrawDateThai: drawDateThai,
        dayOfWeekThai: day,
        highlightMain: "\u23F8\uFE0F",
        highlightSecondary: "\u23F8\uFE0F",
        runningDigits: [],
        threeDigitConviction: defaultConv3D,
        fourDigitConviction: defaultConv4D,
        fourDigitsSet: [],
        threeDigitsDirect: [],
        threeDigitsSwap: [],
        twoDigitsTop: [],
        twoDigitsBottom: [],
        animalPicks: [],
        confidenceScore: 0,
        rationale: defaultConv3D.strategyReason,
        sourceBreakdown: customWeights || {
          historical: 15,
          dayOfWeek: 12,
          kamlangWan: 12,
          animal: cfg.hasAnimals ? 10 : 0,
          flowMomentum: 12,
          killNumbers: 5,
          crossPosition: 12,
          sumRange: 8,
          expertConsensus: 7,
          aiDeep: 12
        },
        facebookPostContent: buildV3FbPost(drawDateThai, "---", [], "----", [], [], "\u23F8\uFE0F", "\u23F8\uFE0F"),
        generatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  }
  try {
    const ai = getGenAIClient();
    if (!ai) {
      throw new Error("GEMINI_API_KEY not configured");
    }
    const drawDateThai = targetDate || upcoming.drawDateThai;
    const day = focusDay || upcoming.dayOfWeekThai;
    const latestDraw = draws[0];
    const systemPrompt = `\u0E04\u0E38\u0E13\u0E04\u0E37\u0E2D\u0E1C\u0E39\u0E49\u0E40\u0E0A\u0E35\u0E48\u0E22\u0E27\u0E0A\u0E32\u0E0D\u0E14\u0E49\u0E32\u0E19\u0E04\u0E13\u0E34\u0E15\u0E28\u0E32\u0E2A\u0E15\u0E23\u0E4C\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E27\u0E34\u0E40\u0E04\u0E23\u0E32\u0E30\u0E2B\u0E4C\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A "${cfg.name}" (Engine V6.0 Dual-Regime: Hanoi Flow-Momentum + Mean-Reversion + Sub-Random Guard)
\u0E1C\u0E25\u0E23\u0E32\u0E07\u0E27\u0E31\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14: ${latestDraw.drawDateThai} \u0E2D\u0E2D\u0E01 3 \u0E15\u0E31\u0E27\u0E17\u0E49\u0E32\u0E22 "${latestDraw.threeDigitsTop}" (2 \u0E15\u0E31\u0E27\u0E1A\u0E19 ${latestDraw.twoDigitsTop}, 2 \u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07 ${latestDraw.twoDigitsBottom}${cfg.hasAnimals ? `, \u0E2A\u0E31\u0E15\u0E27\u0E4C ${latestDraw.animalName || "-"}` : ""})
\u0E2A\u0E16\u0E32\u0E19\u0E30 Signal Gate \u0E1B\u0E31\u0E08\u0E08\u0E38\u0E1A\u0E31\u0E19: ${single19.signalActionLabel}
\u0E1C\u0E25 Walk-Forward Backtest \u0E22\u0E49\u0E2D\u0E19\u0E2B\u0E25\u0E31\u0E07 ${single19.testedDraws} \u0E07\u0E27\u0E14\u0E08\u0E23\u0E34\u0E07: \u0E40\u0E02\u0E49\u0E32 ${single19.hitDraws}/${single19.testedDraws} \u0E07\u0E27\u0E14 (${single19.hitRatePercent}% | \u0E23\u0E2D\u0E1A PLAY \u0E40\u0E02\u0E49\u0E32 ${single19.gatedHitRatePercent}%) | 12 \u0E07\u0E27\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E40\u0E02\u0E49\u0E32 ${single19.last12HitDraws}/${single19.last12Tested} (${single19.last12HitRatePercent}%)

\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E08\u0E32\u0E01\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E22\u0E19\u0E15\u0E4C V6.0 \u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E07\u0E27\u0E14\u0E40\u0E1B\u0E49\u0E32\u0E2B\u0E21\u0E32\u0E22 ${drawDateThai} (${day}):
1. \u0E15\u0E31\u0E27\u0E40\u0E14\u0E35\u0E22\u0E27\u0E40\u0E19\u0E49\u0E19\u0E46 \u0E23\u0E39\u0E14 1 \u0E15\u0E31\u0E27 19 \u0E1B\u0E23\u0E30\u0E15\u0E39 \u0E1A\u0E19+\u0E25\u0E48\u0E32\u0E07 (${lotteryType === "hanoi" ? "Hanoi Flow-Momentum + C10\u22644 PLAY Gate" : "Sweet-Spot Gap 3\u20134 PLAY / Gap 3\u20135 LIGHT"}): \u0E40\u0E14\u0E48\u0E19\u0E2A\u0E38\u0E14 "${mainD}" (\u0E04\u0E49\u0E32\u0E07 ${single19.primaryPick.dueGap4Pos} \u0E07\u0E27\u0E14, \u0E04\u0E30\u0E41\u0E19\u0E19 ${single19.primaryPick.score}) | \u0E01\u0E31\u0E19\u0E23\u0E2D\u0E07 "${secD}"
2. \u0E2A\u0E16\u0E34\u0E15\u0E34\u0E40\u0E09\u0E1E\u0E32\u0E30${day}: \u0E40\u0E14\u0E48\u0E19\u0E1B\u0E23\u0E30\u0E08\u0E33\u0E27\u0E31\u0E19 ${stats.dayStats[upcoming.dayOfWeek]?.topDigits.map((t) => t.digit).join(", ") || "\u0E23\u0E2D\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E15\u0E34\u0E21"}
3. \u0E40\u0E25\u0E02\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 3 \u0E07\u0E27\u0E14 (Flow): ${stats.flowDigits.join(", ")}
4. \u0E0A\u0E38\u0E14\u0E2B\u0E25\u0E31\u0E01\u0E08\u0E32\u0E01 V6.0 Matrix (\u0E22\u0E31\u0E07\u0E40\u0E01\u0E47\u0E1A\u0E44\u0E27\u0E49\u0E1B\u0E01\u0E15\u0E34 + \u0E40\u0E2D\u0E19\u0E08\u0E34\u0E19\u0E25\u0E48\u0E32\u0E07\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E17\u0E32\u0E07):
   - 3 \u0E15\u0E31\u0E27\u0E40\u0E15\u0E47\u0E07\u0E41\u0E19\u0E30\u0E19\u0E33: ${defaultConv3D.mainPick}
   - \u0E0A\u0E38\u0E14 6 \u0E01\u0E25\u0E31\u0E1A: ${defaultConv3D.permutations6.join(", ")}
   - \u0E1E\u0E2D\u0E23\u0E4C\u0E15 15 \u0E0A\u0E38\u0E14 V6.0: ${defaultConv3D.wheeling15Sets.join(", ")}
   - 2 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E40\u0E14\u0E48\u0E19 (00-99 Matrix): ${defaultConv3D.derivedTwoDigits.topList.join(", ")}
   - 2 \u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07\u0E40\u0E14\u0E48\u0E19 (Dedicated V5 Bottom): ${defaultConv3D.derivedTwoDigits.bottomList.join(", ")}

\u0E2A\u0E48\u0E07\u0E1C\u0E25\u0E25\u0E31\u0E1E\u0E18\u0E4C\u0E40\u0E1B\u0E47\u0E19 JSON \u0E15\u0E32\u0E21\u0E42\u0E04\u0E23\u0E07\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E19\u0E35\u0E49 (\u0E2B\u0E49\u0E32\u0E21\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E23\u0E39\u0E14\u0E2B\u0E25\u0E31\u0E01 "${mainD}" \u0E17\u0E35\u0E48\u0E1C\u0E48\u0E32\u0E19 Backtest 35 \u0E07\u0E27\u0E14\u0E40\u0E14\u0E47\u0E14\u0E02\u0E32\u0E14):
{
  "highlightMain": "${mainD}",
  "highlightSecondary": "${secD}",
  "runningDigits": ["${mainD}", "${secD}", "${thirdD}"],
  "threeDigitConviction": {
    "mainPick": "${defaultConv3D.mainPick}",
    "confidenceScore": ${defaultConv3D.confidenceScore},
    "positionBreakdown": ${JSON.stringify(defaultConv3D.positionBreakdown)},
    "supportingPicks": ${JSON.stringify(defaultConv3D.supportingPicks)},
    "permutations6": ${JSON.stringify(defaultConv3D.permutations6)},
    "wheeling4Digits": ${JSON.stringify(defaultConv3D.wheeling4Digits)},
    "wheeling4Sets": ${JSON.stringify(defaultConv3D.wheeling4Sets)},
    "wheeling5Digits": ${JSON.stringify(defaultConv3D.wheeling5Digits)},
    "wheeling5Sets": ${JSON.stringify(defaultConv3D.wheeling5Sets)},
    "derivedTwoDigits": {
      "top": "${defaultConv3D.derivedTwoDigits.top}",
      "bottom": "${defaultConv3D.derivedTwoDigits.bottom}"
    },
    "fourDigitJackpot": "${defaultConv3D.fourDigitJackpot}",
    "totalSum": ${defaultConv3D.totalSum},
    "animalLink": { "name": "${defaultConv3D.animalLink.name}", "number": "${defaultConv3D.animalLink.number}" },
    "strategyReason": "\u0E04\u0E33\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E01\u0E25\u0E22\u0E38\u0E17\u0E18\u0E4C V3 Mean-Reversion + Due-Gap \u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A ${cfg.name}"
  },
  "fourDigitsSet": ${JSON.stringify([defaultConv3D.fourDigitJackpot, ...defaultConv4D.supportingPicks])},
  "threeDigitsDirect": ${JSON.stringify([defaultConv3D.mainPick, ...defaultConv3D.supportingPicks])},
  "threeDigitsSwap": ${JSON.stringify(defaultConv3D.permutations6.filter((x) => x !== defaultConv3D.mainPick))},
  "twoDigitsTop": ${JSON.stringify(defaultConv3D.derivedTwoDigits.topList)},
  "twoDigitsBottom": ${JSON.stringify(defaultConv3D.derivedTwoDigits.bottomList)},
  "animalPicks": [
    { "name": "${defaultConv3D.animalLink.name}", "number": "${defaultConv3D.animalLink.number}", "reason": "\u0E2A\u0E2D\u0E14\u0E04\u0E25\u0E49\u0E2D\u0E07 2 \u0E15\u0E31\u0E27\u0E1A\u0E19 V3" },
    { "name": "${defaultConv3D.animalBackup.name}", "number": "${defaultConv3D.animalBackup.number}", "reason": "\u0E2A\u0E2D\u0E14\u0E04\u0E25\u0E49\u0E2D\u0E07 2 \u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07 V3" }
  ],
  "confidenceScore": ${defaultConv3D.confidenceScore},
  "rationale": "\u0E04\u0E33\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E01\u0E25\u0E22\u0E38\u0E17\u0E18\u0E4C Mean-Reversion & Due-Gap \u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A${cfg.name} \u0E07\u0E27\u0E14 ${drawDateThai}",
  "facebookPostContent": "\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E42\u0E1E\u0E2A\u0E15\u0E4C Facebook \u0E40\u0E15\u0E47\u0E21\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A ${cfg.name} \u0E17\u0E35\u0E48\u0E40\u0E19\u0E49\u0E19 \u0E27\u0E34\u0E48\u0E07/\u0E23\u0E39\u0E14 ${mainD}-${secD}, 2 \u0E15\u0E31\u0E27\u0E1A\u0E19 5 \u0E0A\u0E38\u0E14, \u0E41\u0E25\u0E30\u0E1E\u0E2D\u0E23\u0E4C\u0E15 15 \u0E0A\u0E38\u0E14 V3"
}`;
    const userPrompt = `\u0E01\u0E23\u0E38\u0E13\u0E32\u0E2A\u0E23\u0E38\u0E1B\u0E27\u0E34\u0E40\u0E04\u0E23\u0E32\u0E30\u0E2B\u0E4C\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02${cfg.name} Engine V3 \u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E07\u0E27\u0E14 ${drawDateThai} (${day}) \u0E2B\u0E25\u0E31\u0E07\u0E1C\u0E25\u0E07\u0E27\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 ${latestDraw.drawDateThai} \u0E2D\u0E2D\u0E01 ${latestDraw.threeDigitsTop} \u0E42\u0E14\u0E22\u0E40\u0E19\u0E49\u0E19\u0E27\u0E34\u0E48\u0E07/\u0E23\u0E39\u0E14 ${mainD}-${secD} \u0E41\u0E25\u0E30 2 \u0E15\u0E31\u0E27\u0E1A\u0E19 5 \u0E0A\u0E38\u0E14 \u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E42\u0E1E\u0E2A\u0E15\u0E4C Facebook`;
    const timeoutPromise = new Promise(
      (_, reject) => setTimeout(() => reject(new Error("Gemini request timeout (8s)")), 8e3)
    );
    const response = await Promise.race([
      ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json"
        }
      }),
      timeoutPromise
    ]);
    const text = response.text || "{}";
    let parsedData;
    try {
      parsedData = JSON.parse(text);
    } catch {
      const clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
      parsedData = JSON.parse(clean);
    }
    const conv3D = parsedData.threeDigitConviction || defaultConv3D;
    const main3D = conv3D.mainPick || defaultConv3D.mainPick;
    const top2List = parsedData.twoDigitsTop || defaultConv3D.derivedTwoDigits.topList;
    const bot2List = parsedData.twoDigitsBottom || defaultConv3D.derivedTwoDigits.bottomList;
    const result = {
      lotteryType,
      targetDrawDate: upcoming.drawDate,
      targetDrawDateThai: drawDateThai,
      dayOfWeekThai: day,
      highlightMain: mainD,
      highlightSecondary: secD,
      runningDigits: [mainD, secD, thirdD],
      threeDigitConviction: {
        ...defaultConv3D,
        mainPick: main3D,
        confidenceScore: conv3D.confidenceScore || defaultConv3D.confidenceScore,
        positionBreakdown: conv3D.positionBreakdown || defaultConv3D.positionBreakdown,
        supportingPicks: conv3D.supportingPicks || defaultConv3D.supportingPicks,
        permutations6: conv3D.permutations6 || defaultConv3D.permutations6,
        wheeling4Digits: conv3D.wheeling4Digits || defaultConv3D.wheeling4Digits,
        wheeling4Sets: conv3D.wheeling4Sets || defaultConv3D.wheeling4Sets,
        wheeling5Digits: conv3D.wheeling5Digits || defaultConv3D.wheeling5Digits,
        wheeling5Sets: conv3D.wheeling5Sets || defaultConv3D.wheeling5Sets,
        derivedTwoDigits: conv3D.derivedTwoDigits || defaultConv3D.derivedTwoDigits,
        fourDigitJackpot: conv3D.fourDigitJackpot || defaultConv3D.fourDigitJackpot,
        totalSum: conv3D.totalSum || defaultConv3D.totalSum,
        animalLink: conv3D.animalLink || defaultConv3D.animalLink,
        strategyReason: conv3D.strategyReason || defaultConv3D.strategyReason
      },
      fourDigitConviction: defaultConv4D,
      fourDigitsSet: parsedData.fourDigitsSet || [defaultConv3D.fourDigitJackpot, ...defaultConv4D.supportingPicks],
      threeDigitsDirect: parsedData.threeDigitsDirect || [main3D, ...defaultConv3D.supportingPicks],
      threeDigitsSwap: parsedData.threeDigitsSwap || defaultConv3D.permutations6.filter((x) => x !== main3D),
      twoDigitsTop: top2List,
      twoDigitsBottom: bot2List,
      animalPicks: cfg.hasAnimals ? parsedData.animalPicks || [
        { name: defaultConv3D.animalLink.name, number: defaultConv3D.animalLink.number, reason: `\u0E2A\u0E2D\u0E14\u0E04\u0E25\u0E49\u0E2D\u0E07 2 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E40\u0E14\u0E48\u0E19 ${defaultConv3D.derivedTwoDigits.top}` },
        { name: defaultConv3D.animalBackup.name, number: defaultConv3D.animalBackup.number, reason: `\u0E2A\u0E2D\u0E14\u0E04\u0E25\u0E49\u0E2D\u0E07 2 \u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07\u0E01\u0E33\u0E25\u0E31\u0E07${day}` }
      ] : [],
      confidenceScore: parsedData.confidenceScore || defaultConv3D.confidenceScore,
      rationale: parsedData.rationale || defaultConv3D.strategyReason,
      sourceBreakdown: customWeights || {
        historical: 15,
        dayOfWeek: 12,
        kamlangWan: 12,
        animal: cfg.hasAnimals ? 10 : 0,
        flowMomentum: 12,
        killNumbers: 5,
        crossPosition: 12,
        sumRange: 8,
        expertConsensus: 7,
        aiDeep: 12
      },
      facebookPostContent: parsedData.facebookPostContent || buildV3FbPost(
        drawDateThai,
        main3D,
        conv3D.permutations6 || defaultConv3D.permutations6,
        conv3D.fourDigitJackpot || defaultConv3D.fourDigitJackpot,
        top2List,
        bot2List,
        mainD,
        secD
      ),
      generatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    res.json({ success: true, result });
  } catch (err) {
    console.warn(`AI API temporarily unavailable for ${lotteryType}, using V3/V4 conviction engine:`, err?.message || err);
    const main3D = defaultConv3D.mainPick;
    const top2List = defaultConv3D.derivedTwoDigits.topList;
    const bot2List = defaultConv3D.derivedTwoDigits.bottomList;
    const fallbackResult = {
      lotteryType,
      targetDrawDate: upcoming.drawDate,
      targetDrawDateThai: upcoming.drawDateThai,
      dayOfWeekThai: upcoming.dayOfWeekThai,
      highlightMain: mainD,
      highlightSecondary: secD,
      runningDigits: [mainD, secD, thirdD],
      threeDigitConviction: defaultConv3D,
      fourDigitConviction: defaultConv4D,
      fourDigitsSet: [defaultConv3D.fourDigitJackpot, ...defaultConv4D.supportingPicks],
      threeDigitsDirect: [main3D, ...defaultConv3D.supportingPicks],
      threeDigitsSwap: defaultConv3D.permutations6.filter((x) => x !== main3D),
      twoDigitsTop: top2List,
      twoDigitsBottom: bot2List,
      animalPicks: cfg.hasAnimals ? [
        { name: defaultConv3D.animalLink.name, number: defaultConv3D.animalLink.number, reason: `\u0E2A\u0E2D\u0E14\u0E04\u0E25\u0E49\u0E2D\u0E07 2 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E40\u0E14\u0E48\u0E19 ${defaultConv3D.derivedTwoDigits.top}` },
        { name: defaultConv3D.animalBackup.name, number: defaultConv3D.animalBackup.number, reason: `\u0E2A\u0E2D\u0E14\u0E04\u0E25\u0E49\u0E2D\u0E07 2 \u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07\u0E01\u0E33\u0E25\u0E31\u0E07${upcoming.dayOfWeekThai}` }
      ] : [],
      confidenceScore: defaultConv3D.confidenceScore,
      rationale: defaultConv3D.strategyReason,
      sourceBreakdown: {
        historical: 15,
        dayOfWeek: 12,
        kamlangWan: 12,
        animal: cfg.hasAnimals ? 10 : 0,
        flowMomentum: 12,
        killNumbers: 5,
        crossPosition: 12,
        sumRange: 8,
        expertConsensus: 7,
        aiDeep: 12
      },
      facebookPostContent: buildV3FbPost(
        upcoming.drawDateThai,
        main3D,
        defaultConv3D.permutations6,
        defaultConv3D.fourDigitJackpot,
        top2List,
        bot2List,
        mainD,
        secD
      ),
      generatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    res.json({ success: true, result: fallbackResult });
  }
});
app.get("/api/facebook/config", (_req, res) => {
  res.json({ success: true, config: fbConfig });
});
app.post("/api/facebook/config", (req, res) => {
  const newConfig = { ...fbConfig, ...req.body };
  fbConfig = newConfig;
  saveConfig(fbConfig);
  res.json({ success: true, config: fbConfig });
});
app.post("/api/facebook/test-token", async (req, res) => {
  const { pageId, pageAccessToken } = req.body;
  if (!pageId || !pageAccessToken) {
    return res.status(400).json({
      success: false,
      error: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01 Page ID \u0E41\u0E25\u0E30 Page Access Token \u0E43\u0E2B\u0E49\u0E04\u0E23\u0E1A\u0E16\u0E49\u0E27\u0E19"
    });
  }
  try {
    const url = `https://graph.facebook.com/v19.0/${pageId}?fields=id,name,fan_count,verification_status&access_token=${encodeURIComponent(
      pageAccessToken
    )}`;
    const fbRes = await fetch(url);
    const fbData = await fbRes.json();
    if (fbData.error) {
      fbConfig.status = "disconnected";
      saveConfig(fbConfig);
      return res.status(400).json({
        success: false,
        error: `Facebook Graph API Error: ${fbData.error.message} (Code: ${fbData.error.code})`
      });
    }
    fbConfig.status = "connected";
    fbConfig.pageName = fbData.name || fbConfig.pageName;
    fbConfig.lastSyncTime = (/* @__PURE__ */ new Date()).toISOString();
    saveConfig(fbConfig);
    res.json({
      success: true,
      data: fbData,
      message: `\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E1A\u0E40\u0E1E\u0E08 "${fbData.name}" \u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22! \u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19\u0E23\u0E30\u0E1A\u0E1A\u0E42\u0E1E\u0E2A\u0E15\u0E4C\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34`
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: `\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E44\u0E1B\u0E22\u0E31\u0E07 Facebook \u0E44\u0E14\u0E49: ${err.message}`
    });
  }
});
app.get("/api/facebook/posts", (_req, res) => {
  res.json({ success: true, posts: scheduledPosts });
});
app.post("/api/facebook/posts", (req, res) => {
  const post = req.body;
  const existingIndex = scheduledPosts.findIndex((p) => p.id === post.id);
  if (existingIndex >= 0) {
    scheduledPosts[existingIndex] = { ...scheduledPosts[existingIndex], ...post };
  } else {
    scheduledPosts.unshift(post);
  }
  savePosts(scheduledPosts);
  res.json({ success: true, post, posts: scheduledPosts });
});
app.post("/api/facebook/publish-now", async (req, res) => {
  const { postId, content } = req.body;
  const postIndex = scheduledPosts.findIndex((p) => p.id === postId);
  const targetPost = postIndex >= 0 ? scheduledPosts[postIndex] : null;
  const textToPost = content || (targetPost ? targetPost.content : "");
  if (!textToPost) {
    return res.status(400).json({ success: false, error: "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E2B\u0E32\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E17\u0E35\u0E48\u0E08\u0E30\u0E42\u0E1E\u0E2A\u0E15\u0E4C" });
  }
  if (fbConfig.pageId && fbConfig.pageAccessToken && fbConfig.pageAccessToken.length > 20) {
    try {
      const graphUrl = `https://graph.facebook.com/v19.0/${fbConfig.pageId}/feed`;
      const response = await fetch(graphUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToPost,
          access_token: fbConfig.pageAccessToken
        })
      });
      const data = await response.json();
      if (data.error) {
        if (targetPost) {
          targetPost.status = "failed";
          targetPost.errorLog = data.error.message;
          savePosts(scheduledPosts);
        }
        return res.status(400).json({
          success: false,
          error: `Facebook API: ${data.error.message}`
        });
      }
      if (targetPost) {
        targetPost.status = "published";
        targetPost.publishedAt = (/* @__PURE__ */ new Date()).toISOString();
        targetPost.facebookPostId = data.id;
        savePosts(scheduledPosts);
      }
      return res.json({
        success: true,
        facebookPostId: data.id,
        isSimulated: false,
        message: "\u0E42\u0E1E\u0E2A\u0E15\u0E4C\u0E44\u0E1B\u0E22\u0E31\u0E07\u0E40\u0E1E\u0E08 Facebook \u0E08\u0E23\u0E34\u0E07\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22!",
        posts: scheduledPosts
      });
    } catch (err) {
      if (targetPost) {
        targetPost.status = "failed";
        targetPost.errorLog = err.message;
        savePosts(scheduledPosts);
      }
      return res.status(500).json({
        success: false,
        error: `\u0E40\u0E01\u0E34\u0E14\u0E02\u0E49\u0E2D\u0E1C\u0E34\u0E14\u0E1E\u0E25\u0E32\u0E14\u0E43\u0E19\u0E01\u0E32\u0E23\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D Facebook: ${err.message}`
      });
    }
  }
  const simulatedPostId = `fb_${Date.now()}_simulated`;
  if (targetPost) {
    targetPost.status = "published";
    targetPost.publishedAt = (/* @__PURE__ */ new Date()).toISOString();
    targetPost.facebookPostId = simulatedPostId;
    savePosts(scheduledPosts);
  }
  return res.json({
    success: true,
    facebookPostId: simulatedPostId,
    isSimulated: true,
    message: "\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E42\u0E1E\u0E2A\u0E15\u0E4C\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22! (\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E43\u0E2A\u0E48 Facebook Page Token \u0E43\u0E19\u0E41\u0E17\u0E47\u0E1A\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E1A\u0E40\u0E1E\u0E08\u0E08\u0E23\u0E34\u0E07)",
    posts: scheduledPosts
  });
});
var TELEGRAM_CONFIG_FILENAME = ".telegram_config.json";
var TELEGRAM_LOGS_FILENAME = ".telegram_logs.json";
function getEffectiveTelegramToken(overrideToken) {
  return (overrideToken || telegramConfig?.botToken || process.env.TELEGRAM_BOT_TOKEN || "").trim();
}
function getEffectiveTelegramChatId(overrideChatId) {
  return (overrideChatId || telegramConfig?.chatId || process.env.TELEGRAM_CHAT_ID || "").trim();
}
function parseTelegramChatIds(rawChatId) {
  return rawChatId.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
}
function normalizeEnabledLotteries(input) {
  if (Array.isArray(input) && input.length > 0) {
    const filtered = input.map(resolveLotteryType);
    return Array.from(new Set(filtered));
  }
  return [...ALL_LOTTERY_TYPES];
}
function loadTelegramConfig() {
  const envAlertTime = (process.env.TELEGRAM_ALERT_TIME || "").trim();
  const envEarlyAlertTime = (process.env.TELEGRAM_EARLY_ALERT_TIME || "").trim();
  const envPreDrawAlertTime = (process.env.TELEGRAM_PREDRAW_ALERT_TIME || "").trim();
  const defaultAlert = /^\d{1,2}:\d{2}$/.test(envAlertTime) ? envAlertTime : "17:30";
  const defaultEarly = /^\d{1,2}:\d{2}$/.test(envEarlyAlertTime) ? envEarlyAlertTime : "16:30";
  const defaultPreDraw = /^\d{1,2}:\d{2}$/.test(envPreDrawAlertTime) ? envPreDrawAlertTime : "18:00";
  const defaultTimeInfo = computeTargetAlertTime(2, defaultAlert);
  const data = readJsonFile(TELEGRAM_CONFIG_FILENAME);
  if (data) {
    const hoursAhead = data.hoursAhead || 2;
    const resolvedCustomTime = /^\d{1,2}:\d{2}$/.test(envAlertTime) ? envAlertTime : data.customAlertTime || defaultAlert;
    const timeInfo = computeTargetAlertTime(hoursAhead, resolvedCustomTime);
    const earlyAlert = /^\d{1,2}:\d{2}$/.test(envEarlyAlertTime) ? envEarlyAlertTime : /^\d{1,2}:\d{2}$/.test(data.earlyAlertTime || "") ? data.earlyAlertTime : defaultEarly;
    const preDrawAlert = /^\d{1,2}:\d{2}$/.test(envPreDrawAlertTime) ? envPreDrawAlertTime : /^\d{1,2}:\d{2}$/.test(data.preDrawAlertTime || "") ? data.preDrawAlertTime : defaultPreDraw;
    return {
      enabled: data.enabled ?? true,
      botToken: data.botToken || "",
      chatId: data.chatId || "",
      topicThreadId: data.topicThreadId || "",
      pinMessage: data.pinMessage ?? false,
      disableNotification: data.disableNotification ?? false,
      hoursAhead,
      customAlertTime: `${String(timeInfo.hour).padStart(2, "0")}:${String(timeInfo.minute).padStart(2, "0")}`,
      earlyAlertTime: earlyAlert,
      preDrawAlertTime: preDrawAlert,
      enabledLotteries: normalizeEnabledLotteries(data.enabledLotteries),
      targetTime: data.targetTime || timeInfo.label,
      status: data.status || "connected",
      botUsername: data.botUsername,
      lastNotifiedDate: data.lastNotifiedDate,
      lastAttemptDate: data.lastAttemptDate,
      lastNotifiedByType: data.lastNotifiedByType || (data.lastNotifiedDate ? { lao: data.lastNotifiedDate } : {}),
      lastAttemptByType: data.lastAttemptByType || {},
      lastSyncTime: data.lastSyncTime
    };
  }
  return {
    enabled: true,
    botToken: "",
    chatId: "",
    topicThreadId: "",
    pinMessage: false,
    disableNotification: false,
    hoursAhead: 2,
    customAlertTime: `${String(defaultTimeInfo.hour).padStart(2, "0")}:${String(defaultTimeInfo.minute).padStart(2, "0")}`,
    earlyAlertTime: defaultEarly,
    preDrawAlertTime: defaultPreDraw,
    enabledLotteries: [...ALL_LOTTERY_TYPES],
    targetTime: defaultTimeInfo.label,
    status: "connected",
    lastNotifiedByType: {},
    lastAttemptByType: {}
  };
}
function saveTelegramConfig(cfg) {
  writeJsonFile(TELEGRAM_CONFIG_FILENAME, cfg);
}
function loadTelegramLogs() {
  const parsed = readJsonFile(TELEGRAM_LOGS_FILENAME);
  return Array.isArray(parsed) ? parsed : [];
}
function saveTelegramLogs(logs) {
  writeJsonFile(TELEGRAM_LOGS_FILENAME, logs);
}
var telegramConfig = loadTelegramConfig();
var telegramLogs = loadTelegramLogs();
function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function getAlertTimeInfoForLottery(lt) {
  if (lt === "lao") {
    return computeTargetAlertTime(telegramConfig.hoursAhead, telegramConfig.customAlertTime);
  }
  if (lt === "hanoi" || lt === "malay") {
    return computeTargetAlertTime(2, telegramConfig.earlyAlertTime || "16:30");
  }
  return computeTargetAlertTime(2, telegramConfig.preDrawAlertTime || LOTTERY_CONFIGS[lt].defaultAlertTime);
}
function buildDefaultTelegramMessage(upcoming, stats, lotteryType = "lao") {
  const cfg = LOTTERY_CONFIGS[lotteryType];
  const conv3D = stats.threeDigitConviction;
  const single19 = stats.singleDigit19Door;
  const alertTimeStr = getAlertTimeInfoForLottery(lotteryType).label;
  const isPreDrawLottery = (cfg.alertDaysBefore || 0) >= 1;
  const drawWhenLabel = upcoming.daysUntilDraw === 0 ? "\u0E2D\u0E2D\u0E01\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49" : upcoming.daysUntilDraw === 1 ? "\u0E2D\u0E2D\u0E01\u0E1E\u0E23\u0E38\u0E48\u0E07\u0E19\u0E35\u0E49" : isPreDrawLottery ? "\u0E40\u0E15\u0E37\u0E2D\u0E19\u0E25\u0E48\u0E27\u0E07\u0E2B\u0E19\u0E49\u0E32 1 \u0E27\u0E31\u0E19" : "\u0E07\u0E27\u0E14\u0E16\u0E31\u0E14\u0E44\u0E1B";
  const alertTimingSuffix = isPreDrawLottery ? " (\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E27\u0E22\u0E2D\u0E2D\u0E01 1 \u0E27\u0E31\u0E19)" : "";
  const mainD = single19.primaryPick.digit;
  const secD = single19.backupPick.digit;
  const top2Str = (conv3D.derivedTwoDigits.topList || [conv3D.derivedTwoDigits.top]).slice(0, 5).join(" - ");
  const bot2Str = (conv3D.derivedTwoDigits.bottomList || [conv3D.derivedTwoDigits.bottom]).slice(0, 4).join(" - ");
  const doubleShields = (conv3D.doubleShieldSets || conv3D.fifteenSetsPortfolio.doubleShieldSets || []).join(" - ");
  const animalLine = cfg.hasAnimals ? `
\u{1F409} <b>\u0E19\u0E32\u0E21\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E21\u0E07\u0E04\u0E25:</b> ${escapeHtml(conv3D.animalLink.name)} (${conv3D.animalLink.number}) / ${escapeHtml(conv3D.animalBackup.name)} (${conv3D.animalBackup.number})` : "";
  const closeHint = lotteryType === "lao" ? "20:00 \u0E19." : lotteryType === "baac" ? "10:15 \u0E19." : lotteryType === "gsb" ? "10:15 \u0E19." : lotteryType === "thai" ? "15:00 \u0E19." : "18:00 \u0E19.";
  if (single19.signalAction === "COOL_DOWN") {
    const missCount = single19.circuitBreaker?.consecutivePlayMisses ?? 2;
    return `${cfg.flag}<b>\u3010 \u0E41\u0E08\u0E49\u0E07\u0E40\u0E15\u0E37\u0E2D\u0E19\u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E01\u0E25\u0E38\u0E48\u0E21! ${escapeHtml(cfg.name)}${drawWhenLabel} \u3011</b>${cfg.flag}
\u23F0 \u0E40\u0E27\u0E25\u0E32\u0E41\u0E08\u0E49\u0E07\u0E40\u0E15\u0E37\u0E2D\u0E19 ${alertTimeStr}${alertTimingSuffix} (\u0E2B\u0E27\u0E22\u0E2D\u0E2D\u0E01\u0E40\u0E27\u0E25\u0E32 ${cfg.drawTimeLabel})
\u{1F4C5} \u0E07\u0E27\u0E14\u0E1B\u0E23\u0E30\u0E08\u0E33${escapeHtml(upcoming.drawDateThai)}
\u{1F6A6} <b>\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E31\u0E27\u0E01\u0E23\u0E2D\u0E07 V6.0 (Circuit Breaker):</b> ${escapeHtml(single19.signalActionLabel)}
\u{1F4CA} <i>35 \u0E07\u0E27\u0E14\u0E40\u0E02\u0E49\u0E32 ${single19.hitRatePercent}% (PLAY ${single19.gatedHitRatePercent}%) \u2022 12 \u0E07\u0E27\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 ${single19.last12HitDraws}/${single19.last12Tested} (${single19.last12HitRatePercent}%)</i>

\u23F8\uFE0F <b>\u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27 (\u0E1E\u0E31\u0E01\u0E14\u0E39\u0E40\u0E0A\u0E34\u0E07):</b>
\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E1B\u0E23\u0E30\u0E27\u0E31\u0E15\u0E34\u0E22\u0E49\u0E2D\u0E19\u0E2B\u0E25\u0E31\u0E07\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E23\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E2A\u0E31\u0E48\u0E07 <b>PLAY</b> \u0E1E\u0E1A\u0E27\u0E48\u0E32\u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E19\u0E04\u0E23\u0E1A <b>${missCount} \u0E23\u0E2D\u0E1A</b> \u0E23\u0E30\u0E1A\u0E1A Circuit Breaker \u0E08\u0E36\u0E07\u0E1E\u0E31\u0E01\u0E01\u0E32\u0E23\u0E41\u0E2A\u0E14\u0E07\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E16\u0E19\u0E2D\u0E21\u0E40\u0E07\u0E34\u0E19\u0E15\u0E49\u0E19

\u{1F504} <b>\u0E40\u0E07\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E02\u0E01\u0E32\u0E23\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01:</b>
\u0E23\u0E30\u0E1A\u0E1A\u0E01\u0E33\u0E25\u0E31\u0E07\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E1C\u0E25\u0E40\u0E1A\u0E37\u0E49\u0E2D\u0E07\u0E2B\u0E25\u0E31\u0E07\u0E15\u0E48\u0E2D\u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07 \u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E23\u0E2D\u0E1A <b>PLAY</b> \u0E08\u0E30\u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E40\u0E02\u0E49\u0E32\u0E40\u0E1B\u0E49\u0E32\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 <b>1 \u0E23\u0E2D\u0E1A</b> \u0E08\u0E36\u0E07\u0E08\u0E30\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E41\u0E2A\u0E14\u0E07\u0E2A\u0E16\u0E32\u0E19\u0E30 PLAY \u0E41\u0E25\u0E30\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E15\u0E32\u0E21\u0E1B\u0E01\u0E15\u0E34\u0E04\u0E23\u0E31\u0E1A \u{1F64F}\u2728`;
  }
  return `${cfg.flag}<b>\u3010 \u0E41\u0E08\u0E49\u0E07\u0E40\u0E15\u0E37\u0E2D\u0E19\u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E01\u0E25\u0E38\u0E48\u0E21! ${escapeHtml(cfg.name)}${drawWhenLabel} \u3011</b>${cfg.flag}
\u23F0 \u0E40\u0E27\u0E25\u0E32\u0E41\u0E08\u0E49\u0E07\u0E40\u0E15\u0E37\u0E2D\u0E19 ${alertTimeStr}${alertTimingSuffix} (\u0E2B\u0E27\u0E22\u0E2D\u0E2D\u0E01\u0E40\u0E27\u0E25\u0E32 ${cfg.drawTimeLabel})
\u{1F4C5} \u0E07\u0E27\u0E14\u0E1B\u0E23\u0E30\u0E08\u0E33${escapeHtml(upcoming.drawDateThai)}
\u{1F6A6} <b>\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E15\u0E31\u0E27\u0E01\u0E23\u0E2D\u0E07 V6.0:</b> ${escapeHtml(single19.signalActionLabel)}
\u{1F4CA} <i>35 \u0E07\u0E27\u0E14\u0E40\u0E02\u0E49\u0E32 ${single19.hitRatePercent}% (PLAY ${single19.gatedHitRatePercent}%) \u2022 12 \u0E07\u0E27\u0E14\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 ${single19.last12HitDraws}/${single19.last12Tested} (${single19.last12HitRatePercent}%) \u2022 \u0E04\u0E38\u0E21 2 \u0E15\u0E31\u0E27 ${single19.last12DualHitDraws}/${single19.last12Tested} (${single19.last12DualRatePercent}%)</i>

\u{1F525} <b>\u0E23\u0E39\u0E14 1 \u0E15\u0E31\u0E27 19 \u0E1B\u0E23\u0E30\u0E15\u0E39 \u0E1A\u0E19+\u0E25\u0E48\u0E32\u0E07 (\u0E15\u0E31\u0E27\u0E40\u0E14\u0E35\u0E22\u0E27\u0E40\u0E19\u0E49\u0E19\u0E46):</b> \u{1F31F} <code>${mainD}</code> \u{1F31F} (\u0E04\u0E49\u0E32\u0E07 ${single19.primaryPick.dueGap4Pos} \u0E07\u0E27\u0E14 \u2022 \u0E04\u0E30\u0E41\u0E19\u0E19 ${single19.primaryPick.score})
\u{1F6E1}\uFE0F <b>\u0E15\u0E31\u0E27\u0E01\u0E31\u0E19\u0E23\u0E2D\u0E07:</b> <code>${secD}</code> (\u0E04\u0E49\u0E32\u0E07 ${single19.backupPick.dueGap4Pos} \u0E07\u0E27\u0E14)

\u{1F3AF} <b>2 \u0E15\u0E31\u0E27\u0E1A\u0E19 (5 \u0E0A\u0E38\u0E14\u0E04\u0E31\u0E14\u0E1E\u0E34\u0E40\u0E28\u0E29):</b> <code>${top2Str}</code>
\u{1F3AF} <b>2 \u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07 (\u0E40\u0E2D\u0E19\u0E08\u0E34\u0E19\u0E25\u0E48\u0E32\u0E07 V6.0):</b> <code>${bot2Str}</code>

\u{1F451} <b>\u0E1F\u0E31\u0E19\u0E18\u0E07 3 \u0E15\u0E31\u0E27\u0E40\u0E15\u0E47\u0E07 \u0E40\u0E21\u0E47\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27:</b> <code>${conv3D.mainPick}</code>
\u{1F48E} <b>\u0E0A\u0E38\u0E14 6 \u0E01\u0E25\u0E31\u0E1A (\u0E40\u0E15\u0E47\u0E07-\u0E42\u0E15\u0E4A\u0E14):</b> <code>${conv3D.permutations6.join(" - ")}</code>

\u{1F6E1}\uFE0F <b>\u0E1E\u0E2D\u0E23\u0E4C\u0E15 15 \u0E0A\u0E38\u0E14 V6.0 (13 \u0E0A\u0E38\u0E14\u0E2B\u0E25\u0E31\u0E01 + 2 \u0E40\u0E01\u0E23\u0E32\u0E30\u0E01\u0E31\u0E19\u0E40\u0E1A\u0E34\u0E49\u0E25):</b>
\u{1F947} <b>Tier 1 (\u0E40\u0E21\u0E47\u0E14\u0E17\u0E2D\u0E07):</b> <code>${conv3D.fifteenSetsPortfolio.tier1Gold.join(" - ")}</code>
\u{1F948} <b>Tier 2 (\u0E40\u0E21\u0E47\u0E14\u0E40\u0E07\u0E34\u0E19):</b> <code>${conv3D.fifteenSetsPortfolio.tier2Silver.join(" - ")}</code>
\u{1F949} <b>Tier 3 (\u0E2B\u0E25\u0E31\u0E01\u0E40\u0E2A\u0E23\u0E34\u0E21 + \u0E01\u0E31\u0E19\u0E40\u0E1A\u0E34\u0E49\u0E25):</b> <code>${conv3D.fifteenSetsPortfolio.tier3Shield.join(" - ")}</code>${doubleShields ? `
\u{1F6E1}\uFE0F <b>\u0E40\u0E01\u0E23\u0E32\u0E30\u0E01\u0E31\u0E19\u0E40\u0E1A\u0E34\u0E49\u0E25:</b> <code>${doubleShields}</code>` : ""}

\u2B50 <b>${escapeHtml(cfg.fourDigitsLabel)} \u0E41\u0E08\u0E47\u0E01\u0E1E\u0E2D\u0E15\u0E40\u0E2A\u0E23\u0E34\u0E21:</b> <code>${conv3D.fourDigitJackpot}</code>${animalLine}

\u26A0\uFE0F <i>\u0E23\u0E30\u0E1A\u0E1A\u0E1B\u0E34\u0E14\u0E23\u0E31\u0E1A\u0E41\u0E17\u0E07\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${closeHint} \u0E41\u0E19\u0E30\u0E19\u0E33\u0E40\u0E14\u0E34\u0E19\u0E40\u0E07\u0E34\u0E19\u0E2A\u0E21\u0E48\u0E33\u0E40\u0E2A\u0E21\u0E2D\u0E15\u0E32\u0E21\u0E2A\u0E16\u0E32\u0E19\u0E30 Signal Gate \u0E14\u0E49\u0E32\u0E19\u0E1A\u0E19\u0E04\u0E23\u0E31\u0E1A</i> \u{1F4B0}\u2728`;
}
function getTelegramSchedulerStatus() {
  const now = /* @__PURE__ */ new Date();
  const bangkokTime = new Date(now.getTime() + 7 * 60 * 60 * 1e3);
  const dayOfWeek = bangkokTime.getUTCDay();
  const currentHour = bangkokTime.getUTCHours();
  const currentMin = bangkokTime.getUTCMinutes();
  const todayStr = bangkokTime.toISOString().slice(0, 10);
  const thaiDays = ["\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C", "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C", "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23", "\u0E1E\u0E38\u0E18", "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35", "\u0E28\u0E38\u0E01\u0E23\u0E4C", "\u0E40\u0E2A\u0E32\u0E23\u0E4C"];
  const enabledLotteries = normalizeEnabledLotteries(telegramConfig.enabledLotteries);
  const isDrawDay = enabledLotteries.some((lt) => isLotteryAlertOnDate(LOTTERY_CONFIGS[lt], bangkokTime));
  const timeInfo = computeTargetAlertTime(telegramConfig.hoursAhead, telegramConfig.customAlertTime);
  const earlyTimeInfo = computeTargetAlertTime(2, telegramConfig.earlyAlertTime || "16:30");
  const preDrawTimeInfo = computeTargetAlertTime(2, telegramConfig.preDrawAlertTime || "18:00");
  const currentTotalMin = currentHour * 60 + currentMin;
  const targetTotalMin = timeInfo.hour * 60 + timeInfo.minute;
  const effectiveToken = getEffectiveTelegramToken();
  const effectiveChatIds = parseTelegramChatIds(getEffectiveTelegramChatId());
  const hasEnvToken = Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_BOT_TOKEN.trim().length > 20);
  const hasEnvChatId = Boolean(process.env.TELEGRAM_CHAT_ID && parseTelegramChatIds(process.env.TELEGRAM_CHAT_ID).length > 0);
  const hasToken = Boolean(effectiveToken.length > 20);
  const hasChatId = effectiveChatIds.length > 0;
  const byTypeStatus = ALL_LOTTERY_TYPES.reduce((acc, lt) => {
    const cfg = LOTTERY_CONFIGS[lt];
    acc[lt] = {
      enabled: enabledLotteries.includes(lt),
      isDrawDayToday: isLotteryDrawOnDate(cfg, bangkokTime),
      isAlertDayToday: isLotteryAlertOnDate(cfg, bangkokTime),
      alertDaysBefore: cfg.alertDaysBefore || 0,
      alertTimeLabel: getAlertTimeInfoForLottery(lt).label,
      drawTimeLabel: cfg.drawTimeLabel,
      notifiedToday: telegramConfig.lastNotifiedByType?.[lt] === todayStr
    };
    return acc;
  }, {});
  const alreadyNotifiedToday = enabledLotteries.filter((lt) => isLotteryAlertOnDate(LOTTERY_CONFIGS[lt], bangkokTime)).every((lt) => telegramConfig.lastNotifiedByType?.[lt] === todayStr) && enabledLotteries.some((lt) => isLotteryAlertOnDate(LOTTERY_CONFIGS[lt], bangkokTime));
  return {
    serverBangkokTime: `${String(currentHour).padStart(2, "0")}:${String(currentMin).padStart(2, "0")} \u0E19.`,
    serverBangkokDate: todayStr,
    dayOfWeekThai: thaiDays[dayOfWeek],
    isDrawDay,
    targetAlertTime: timeInfo.label,
    targetAlertHHMM: `${String(timeInfo.hour).padStart(2, "0")}:${String(timeInfo.minute).padStart(2, "0")}`,
    earlyAlertTime: earlyTimeInfo.label,
    earlyAlertHHMM: `${String(earlyTimeInfo.hour).padStart(2, "0")}:${String(earlyTimeInfo.minute).padStart(2, "0")}`,
    preDrawAlertTime: preDrawTimeInfo.label,
    preDrawAlertHHMM: `${String(preDrawTimeInfo.hour).padStart(2, "0")}:${String(preDrawTimeInfo.minute).padStart(2, "0")}`,
    isPastAlertTimeToday: currentTotalMin >= targetTotalMin,
    isBeforeDrawToday: currentTotalMin <= 20 * 60 + 30,
    enabled: telegramConfig.enabled,
    enabledLotteries,
    byTypeStatus,
    hasToken,
    hasChatId,
    groupCount: effectiveChatIds.length,
    envConfigured: {
      hasEnvToken,
      hasEnvChatId
    },
    configSaved: import_fs.default.existsSync(import_path.default.join(RUNTIME_DIR, TELEGRAM_CONFIG_FILENAME)) || hasEnvToken && hasEnvChatId,
    alreadyNotifiedToday,
    lastNotifiedDate: telegramConfig.lastNotifiedDate || null,
    lastSyncTime: telegramConfig.lastSyncTime || null,
    runtimeMode: isVercelRuntime ? "vercel-serverless" : "node-server"
  };
}
async function dispatchTelegramNotification(message, overrideChatId, overrideToken, options) {
  const token = getEffectiveTelegramToken(overrideToken);
  const rawChatId = getEffectiveTelegramChatId(overrideChatId);
  const chatIds = parseTelegramChatIds(rawChatId);
  if (token && token.length > 20) {
    if (chatIds.length === 0) {
      return {
        success: false,
        message: '\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01 Telegram Group Chat ID (\u0E40\u0E0A\u0E48\u0E19 -1001234567890) \u0E2B\u0E23\u0E37\u0E2D\u0E01\u0E14\u0E1B\u0E38\u0E48\u0E21 "\u{1F50D} \u0E04\u0E49\u0E19\u0E2B\u0E32\u0E01\u0E25\u0E38\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34"',
        isSimulated: false
      };
    }
    const threadIdStr = (options?.topicThreadId ?? telegramConfig.topicThreadId ?? "").trim();
    const threadId = threadIdStr && /^\d+$/.test(threadIdStr) ? parseInt(threadIdStr, 10) : void 0;
    const shouldPin = options?.pinMessage ?? telegramConfig.pinMessage ?? false;
    const silent = options?.disableNotification ?? telegramConfig.disableNotification ?? false;
    const looksLikeHtml = /<(b|i|code|pre|strong|em|a)\b/i.test(message);
    const successes = [];
    const failures = [];
    for (const cid of chatIds) {
      try {
        const endpoint = `https://api.telegram.org/bot${token}/sendMessage`;
        const payload = {
          chat_id: cid,
          text: message,
          disable_notification: silent
        };
        if (looksLikeHtml) payload.parse_mode = "HTML";
        if (threadId) payload.message_thread_id = threadId;
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.ok) {
          const desc = String(data.description || `HTTP ${response.status}`);
          let friendly = desc;
          if (response.status === 401 || desc.includes("Unauthorized")) {
            friendly = "Telegram Bot Token \u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07 (\u0E01\u0E23\u0E38\u0E13\u0E32\u0E04\u0E31\u0E14\u0E25\u0E2D\u0E01 Token \u0E08\u0E32\u0E01 @BotFather \u0E43\u0E2B\u0E49\u0E04\u0E23\u0E1A\u0E16\u0E49\u0E27\u0E19)";
          } else if (desc.includes("chat not found")) {
            friendly = `\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E01\u0E25\u0E38\u0E48\u0E21 Chat ID "${cid}" (\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E27\u0E48\u0E32\u0E44\u0E14\u0E49\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1A\u0E2D\u0E17\u0E40\u0E02\u0E49\u0E32\u0E01\u0E25\u0E38\u0E48\u0E21 Telegram \u0E41\u0E25\u0E30\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E17\u0E31\u0E01\u0E17\u0E32\u0E22\u0E43\u0E19\u0E01\u0E25\u0E38\u0E48\u0E21\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 1 \u0E04\u0E23\u0E31\u0E49\u0E07\u0E41\u0E25\u0E49\u0E27)`;
          } else if (desc.includes("bot was kicked") || desc.includes("not a member") || response.status === 403) {
            friendly = `\u0E1A\u0E2D\u0E17\u0E44\u0E21\u0E48\u0E21\u0E35\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E43\u0E19\u0E01\u0E25\u0E38\u0E48\u0E21 "${cid}" \u0E2B\u0E23\u0E37\u0E2D\u0E16\u0E39\u0E01\u0E25\u0E1A\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E01\u0E25\u0E38\u0E48\u0E21 (\u0E01\u0E23\u0E38\u0E13\u0E32\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1A\u0E2D\u0E17\u0E01\u0E25\u0E31\u0E1A\u0E40\u0E02\u0E49\u0E32\u0E01\u0E25\u0E38\u0E48\u0E21)`;
          } else if (desc.includes("not enough rights")) {
            friendly = `\u0E01\u0E25\u0E38\u0E48\u0E21 "${cid}" \u0E1B\u0E34\u0E14\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E44\u0E21\u0E48\u0E43\u0E2B\u0E49\u0E1A\u0E2D\u0E17\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21 (\u0E01\u0E23\u0E38\u0E13\u0E32\u0E15\u0E31\u0E49\u0E07\u0E1A\u0E2D\u0E17\u0E40\u0E1B\u0E47\u0E19 Admin \u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E1B\u0E34\u0E14\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C Send Messages)`;
          }
          failures.push(`${cid}: ${friendly}`);
          continue;
        }
        successes.push(cid);
        if (shouldPin && data.result?.message_id) {
          await fetch(`https://api.telegram.org/bot${token}/pinChatMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: cid,
              message_id: data.result.message_id,
              disable_notification: true
            })
          }).catch(() => {
          });
        }
      } catch (err) {
        failures.push(`${cid}: ${err.message}`);
      }
    }
    if (successes.length > 0 && failures.length === 0) {
      telegramConfig.status = "connected";
      telegramConfig.lastSyncTime = (/* @__PURE__ */ new Date()).toISOString();
      saveTelegramConfig(telegramConfig);
      return {
        success: true,
        message: `\u0E2A\u0E48\u0E07\u0E41\u0E08\u0E49\u0E07\u0E40\u0E15\u0E37\u0E2D\u0E19\u0E40\u0E02\u0E49\u0E32\u0E01\u0E25\u0E38\u0E48\u0E21 Telegram \u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08\u0E41\u0E25\u0E49\u0E27! (${successes.join(", ")})`,
        isSimulated: false
      };
    }
    if (successes.length > 0 && failures.length > 0) {
      return {
        success: true,
        message: `\u0E2A\u0E48\u0E07\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 ${successes.length} \u0E01\u0E25\u0E38\u0E48\u0E21 (${successes.join(", ")}) \u0E41\u0E15\u0E48\u0E44\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 ${failures.length} \u0E01\u0E25\u0E38\u0E48\u0E21: ${failures.join(" | ")}`,
        isSimulated: false
      };
    }
    return {
      success: false,
      message: failures.join(" | "),
      isSimulated: false
    };
  }
  return {
    success: true,
    message: "\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E2A\u0E48\u0E07\u0E40\u0E02\u0E49\u0E32\u0E01\u0E25\u0E38\u0E48\u0E21 Telegram \u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 (\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E43\u0E2A\u0E48 Bot Token \u2014 \u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01 Token \u0E08\u0E32\u0E01 @BotFather \u0E2B\u0E23\u0E37\u0E2D\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32\u0E43\u0E19 Secrets \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E2A\u0E48\u0E07\u0E40\u0E02\u0E49\u0E32\u0E01\u0E25\u0E38\u0E48\u0E21\u0E08\u0E23\u0E34\u0E07)",
    isSimulated: true
  };
}
var isTelegramSchedulerRunning = false;
async function runTelegramAutoScheduler(options) {
  if (isTelegramSchedulerRunning) {
    return { triggered: false, reason: "\u0E01\u0E33\u0E25\u0E31\u0E07\u0E1B\u0E23\u0E30\u0E21\u0E27\u0E25\u0E1C\u0E25\u0E23\u0E2D\u0E1A\u0E2A\u0E48\u0E07 Telegram \u0E2D\u0E22\u0E39\u0E48" };
  }
  isTelegramSchedulerRunning = true;
  try {
    if (!telegramConfig.enabled && !options?.force) {
      return { triggered: false, reason: "\u0E23\u0E30\u0E1A\u0E1A\u0E41\u0E08\u0E49\u0E07\u0E40\u0E15\u0E37\u0E2D\u0E19\u0E01\u0E25\u0E38\u0E48\u0E21 Telegram \u0E16\u0E39\u0E01\u0E1B\u0E34\u0E14\u0E2D\u0E22\u0E39\u0E48" };
    }
    const now = /* @__PURE__ */ new Date();
    const bangkokTime = new Date(now.getTime() + 7 * 60 * 60 * 1e3);
    const currentHour = bangkokTime.getUTCHours();
    const currentMin = bangkokTime.getUTCMinutes();
    const todayStr = bangkokTime.toISOString().slice(0, 10);
    const currentTotalMin = currentHour * 60 + currentMin;
    const enabledLotteries = normalizeEnabledLotteries(telegramConfig.enabledLotteries);
    let scopedEnabled = enabledLotteries;
    if (options?.slot === "morning") {
      scopedEnabled = enabledLotteries.filter((lt) => lt === "baac" || lt === "gsb");
    } else if (options?.slot === "thai" || options?.slot === "predraw") {
      scopedEnabled = enabledLotteries.filter((lt) => lt === "thai" || lt === "gsb" || lt === "baac");
    } else if (options?.slot === "early") {
      scopedEnabled = enabledLotteries.filter((lt) => lt === "hanoi" || lt === "malay");
    } else if (options?.slot === "lao") {
      scopedEnabled = enabledLotteries.filter((lt) => lt === "lao");
    }
    const targetTypes = options?.force ? options.lotteryType ? [options.lotteryType] : scopedEnabled.filter((lt) => isLotteryAlertOnDate(LOTTERY_CONFIGS[lt], bangkokTime)).length > 0 ? scopedEnabled.filter((lt) => isLotteryAlertOnDate(LOTTERY_CONFIGS[lt], bangkokTime)) : [options.lotteryType || "lao"] : options?.lotteryType ? scopedEnabled.filter((lt) => lt === options.lotteryType) : scopedEnabled;
    const dueTypes = [];
    const skipReasons = [];
    const cronGraceMinutes = options?.allowCronHourGrace ? 35 : 0;
    for (const lt of targetTypes) {
      const cfg = LOTTERY_CONFIGS[lt];
      if (!options?.force) {
        if (!isLotteryAlertOnDate(cfg, bangkokTime)) {
          skipReasons.push(
            (cfg.alertDaysBefore || 0) >= 1 ? `${cfg.shortName}: \u0E27\u0E31\u0E19\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E23\u0E2D\u0E1A\u0E40\u0E15\u0E37\u0E2D\u0E19\u0E25\u0E48\u0E27\u0E07\u0E2B\u0E19\u0E49\u0E32 1 \u0E27\u0E31\u0E19` : `${cfg.shortName}: \u0E27\u0E31\u0E19\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E2D\u0E2D\u0E01`
          );
          continue;
        }
        const alertInfo = getAlertTimeInfoForLottery(lt);
        const alertMin = alertInfo.hour * 60 + alertInfo.minute - cronGraceMinutes;
        if (currentTotalMin < alertMin) {
          skipReasons.push(`${cfg.shortName}: \u0E23\u0E2D ${alertInfo.label}`);
          continue;
        }
        const effectiveCutoffMin = (cfg.alertDaysBefore || 0) >= 1 ? 23 * 60 + 55 : cfg.cutoffTotalMin;
        if (currentTotalMin > effectiveCutoffMin) {
          skipReasons.push(`${cfg.shortName}: \u0E40\u0E25\u0E22\u0E40\u0E27\u0E25\u0E32\u0E2A\u0E48\u0E07\u0E41\u0E25\u0E49\u0E27`);
          continue;
        }
        if (telegramConfig.lastNotifiedByType?.[lt] === todayStr) {
          skipReasons.push(`${cfg.shortName}: \u0E2A\u0E48\u0E07\u0E41\u0E25\u0E49\u0E27\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49`);
          continue;
        }
        if (telegramConfig.lastAttemptByType?.[lt] === todayStr) {
          skipReasons.push(`${cfg.shortName}: \u0E23\u0E2D\u0E15\u0E23\u0E27\u0E08 Token/ChatID`);
          continue;
        }
      }
      dueTypes.push(lt);
    }
    if (dueTypes.length === 0) {
      return {
        triggered: false,
        reason: skipReasons.length > 0 ? skipReasons.join(" | ") : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E16\u0E36\u0E07\u0E23\u0E2D\u0E1A\u0E41\u0E08\u0E49\u0E07\u0E40\u0E15\u0E37\u0E2D\u0E19\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49"
      };
    }
    await Promise.race([
      Promise.all(
        dueTypes.map((lt) => {
          const st = liveSyncState[lt];
          const needsFreshSync = !st.lastSyncedAt || Boolean(inFlightSyncPromises[lt]) || Date.now() - new Date(st.lastSyncedAt).getTime() > LIVE_CHECK_COOLDOWN_MS;
          return needsFreshSync ? syncLotteryFromLiveSource(lt, { force: !st.lastSyncedAt }) : Promise.resolve();
        })
      ),
      new Promise((resolve) => setTimeout(resolve, 7500))
    ]);
    const dispatchedResults = [];
    telegramConfig.lastNotifiedByType = telegramConfig.lastNotifiedByType || {};
    telegramConfig.lastAttemptByType = telegramConfig.lastAttemptByType || {};
    for (const lt of dueTypes) {
      if (!options?.force && telegramConfig.lastNotifiedByType?.[lt] === todayStr) {
        continue;
      }
      const cfg = LOTTERY_CONFIGS[lt];
      const draws = getAllDraws(lt);
      const stats = computeComprehensiveStats(draws, /* @__PURE__ */ new Date(), lt);
      const upcoming = getUpcomingLaoDraw(/* @__PURE__ */ new Date(), cfg.defaultDaysAheadPost, draws, lt);
      const conv3D = stats.threeDigitConviction;
      const autoMsg = buildDefaultTelegramMessage(upcoming, stats, lt);
      const res = await dispatchTelegramNotification(autoMsg);
      telegramConfig.lastSyncTime = (/* @__PURE__ */ new Date()).toISOString();
      if (res.success && !res.isSimulated) {
        telegramConfig.lastNotifiedByType[lt] = todayStr;
        if (lt === "lao") telegramConfig.lastNotifiedDate = todayStr;
        delete telegramConfig.lastAttemptByType[lt];
      } else {
        telegramConfig.lastAttemptByType[lt] = todayStr;
      }
      const targetRecipient = getEffectiveTelegramChatId() || (res.isSimulated ? "\u0E08\u0E33\u0E25\u0E2D\u0E07" : "Telegram Group");
      const logItem = {
        id: `tg_auto_${lt}_${Date.now()}`,
        sentAt: (/* @__PURE__ */ new Date()).toISOString(),
        lotteryType: lt,
        drawDate: todayStr,
        drawDateThai: `${cfg.flag} ${cfg.shortName} \u2022 ${upcoming.drawDateThai}`,
        status: res.success ? res.isSimulated ? "simulated" : "success" : "failed",
        recipient: targetRecipient,
        numbersSummary: stats.singleDigit19Door.signalAction === "COOL_DOWN" ? `[${cfg.shortName} \u23F8\uFE0FCOOL-DOWN] \u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27 (PLAY \u0E2B\u0E25\u0E38\u0E14 ${stats.singleDigit19Door.circuitBreaker?.consecutivePlayMisses ?? 2} \u0E23\u0E2D\u0E1A\u0E15\u0E34\u0E14)` : `[${cfg.shortName} ${stats.singleDigit19Door.signalAction === "BET_STANDARD" ? "\u{1F7E2}PLAY" : stats.singleDigit19Door.signalAction === "BET_LIGHT" ? "\u{1F7E1}LIGHT" : "\u{1F534}SKIP"}] \u0E23\u0E39\u0E14: ${stats.singleDigit19Door.primaryPick.digit} (\u0E01\u0E31\u0E19 ${stats.singleDigit19Door.backupPick.digit}) | 3 \u0E15\u0E31\u0E27: ${conv3D.mainPick}`,
        messagePreview: autoMsg.replace(/<[^>]+>/g, "").slice(0, 120) + "...",
        error: res.success ? void 0 : res.message
      };
      telegramLogs.unshift(logItem);
      dispatchedResults.push({ lotteryType: lt, result: res, log: logItem });
    }
    if (telegramLogs.length > 60) telegramLogs = telegramLogs.slice(0, 60);
    saveTelegramConfig(telegramConfig);
    saveTelegramLogs(telegramLogs);
    return {
      triggered: dispatchedResults.length > 0,
      dispatched: dispatchedResults,
      result: dispatchedResults[0]?.result,
      log: dispatchedResults[0]?.log,
      logs: telegramLogs
    };
  } catch (e) {
    console.error("[TelegramAutoNotifier] Error:", e.message);
    return { triggered: false, reason: e.message };
  } finally {
    isTelegramSchedulerRunning = false;
  }
}
app.get("/api/telegram/config", (_req, res) => {
  res.json({ success: true, config: telegramConfig, schedulerStatus: getTelegramSchedulerStatus() });
});
app.get("/api/telegram/status", async (_req, res) => {
  const check = isVercelRuntime || !startupLiveSyncCompleted ? { triggered: false, reason: isVercelRuntime ? "vercel-readonly-status" : "waiting-initial-live-sync" } : await runTelegramAutoScheduler({ source: "heartbeat" });
  res.json({
    success: true,
    schedulerStatus: getTelegramSchedulerStatus(),
    config: telegramConfig,
    logs: telegramLogs,
    check
  });
});
app.post("/api/telegram/config", (req, res) => {
  const {
    botToken,
    chatId,
    topicThreadId,
    pinMessage,
    disableNotification,
    enabled,
    hoursAhead,
    customAlertTime,
    earlyAlertTime,
    preDrawAlertTime,
    enabledLotteries
  } = req.body;
  const nextHours = hoursAhead !== void 0 ? hoursAhead : telegramConfig.hoursAhead;
  const nextCustomTime = customAlertTime !== void 0 ? customAlertTime : telegramConfig.customAlertTime;
  const timeInfo = computeTargetAlertTime(nextHours, nextCustomTime);
  const nextEarlyTime = earlyAlertTime !== void 0 && /^\d{1,2}:\d{2}$/.test(String(earlyAlertTime).trim()) ? String(earlyAlertTime).trim() : telegramConfig.earlyAlertTime || "16:30";
  const nextPreDrawTime = preDrawAlertTime !== void 0 && /^\d{1,2}:\d{2}$/.test(String(preDrawAlertTime).trim()) ? String(preDrawAlertTime).trim() : telegramConfig.preDrawAlertTime || "18:00";
  telegramConfig = {
    ...telegramConfig,
    ...req.body,
    botToken: botToken !== void 0 ? String(botToken).trim() : telegramConfig.botToken,
    chatId: chatId !== void 0 ? String(chatId).trim() : telegramConfig.chatId,
    topicThreadId: topicThreadId !== void 0 ? String(topicThreadId).trim() : telegramConfig.topicThreadId,
    pinMessage: pinMessage !== void 0 ? Boolean(pinMessage) : telegramConfig.pinMessage,
    disableNotification: disableNotification !== void 0 ? Boolean(disableNotification) : telegramConfig.disableNotification,
    enabled: enabled !== void 0 ? enabled : telegramConfig.enabled,
    hoursAhead: nextHours,
    customAlertTime: `${String(timeInfo.hour).padStart(2, "0")}:${String(timeInfo.minute).padStart(2, "0")}`,
    earlyAlertTime: nextEarlyTime,
    preDrawAlertTime: nextPreDrawTime,
    enabledLotteries: enabledLotteries !== void 0 ? normalizeEnabledLotteries(enabledLotteries) : normalizeEnabledLotteries(telegramConfig.enabledLotteries),
    targetTime: timeInfo.label
  };
  delete telegramConfig.lastAttemptDate;
  telegramConfig.lastAttemptByType = {};
  saveTelegramConfig(telegramConfig);
  res.json({ success: true, config: telegramConfig, schedulerStatus: getTelegramSchedulerStatus() });
});
app.get("/api/telegram/logs", (_req, res) => {
  res.json({ success: true, logs: telegramLogs });
});
app.post("/api/telegram/detect-groups", async (req, res) => {
  const token = getEffectiveTelegramToken(req.body?.botToken);
  if (!token || token.length < 20) {
    return res.status(400).json({
      success: false,
      error: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01 Bot Token \u0E08\u0E32\u0E01 @BotFather \u0E01\u0E48\u0E2D\u0E19\u0E01\u0E14\u0E04\u0E49\u0E19\u0E2B\u0E32\u0E01\u0E25\u0E38\u0E48\u0E21"
    });
  }
  try {
    const meRes = await fetch(`https://api.telegram.org/bot${token}/getMe`);
    const meData = await meRes.json().catch(() => ({}));
    if (!meRes.ok || !meData.ok) {
      return res.status(400).json({
        success: false,
        error: `Bot Token \u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07: ${meData.description || meRes.status}`
      });
    }
    const botUsername = meData.result?.username || "";
    if (botUsername) {
      telegramConfig.botUsername = botUsername;
      saveTelegramConfig(telegramConfig);
    }
    const updatesRes = await fetch(`https://api.telegram.org/bot${token}/getUpdates?limit=50`);
    const updatesData = await updatesRes.json().catch(() => ({}));
    const chatsMap = /* @__PURE__ */ new Map();
    if (updatesData.ok && Array.isArray(updatesData.result)) {
      for (const upd of updatesData.result) {
        const chat = upd.message?.chat || upd.my_chat_member?.chat || upd.channel_post?.chat || upd.edited_message?.chat;
        if (chat && chat.id !== void 0) {
          const cid = String(chat.id);
          chatsMap.set(cid, {
            chatId: cid,
            title: chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(" ") || cid,
            type: chat.type || "group",
            username: chat.username
          });
        }
      }
    }
    const groups = Array.from(chatsMap.values());
    return res.json({
      success: true,
      bot: {
        id: meData.result?.id,
        firstName: meData.result?.first_name,
        username: botUsername
      },
      groups,
      message: groups.length > 0 ? `\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E1A\u0E2D\u0E17 @${botUsername} \u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08! \u0E1E\u0E1A ${groups.length} \u0E41\u0E0A\u0E15/\u0E01\u0E25\u0E38\u0E48\u0E21\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14` : `\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E1A\u0E2D\u0E17 @${botUsername} \u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E41\u0E15\u0E48\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E43\u0E19\u0E01\u0E25\u0E38\u0E48\u0E21 (\u0E43\u0E2B\u0E49\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E1A\u0E2D\u0E17\u0E40\u0E02\u0E49\u0E32\u0E01\u0E25\u0E38\u0E48\u0E21 \u0E41\u0E25\u0E49\u0E27\u0E1E\u0E34\u0E21\u0E1E\u0E4C /start \u0E2B\u0E23\u0E37\u0E2D\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E43\u0E14\u0E01\u0E47\u0E44\u0E14\u0E49\u0E43\u0E19\u0E01\u0E25\u0E38\u0E48\u0E21 1 \u0E04\u0E23\u0E31\u0E49\u0E07 \u0E08\u0E32\u0E01\u0E19\u0E31\u0E49\u0E19\u0E01\u0E14\u0E04\u0E49\u0E19\u0E2B\u0E32\u0E43\u0E2B\u0E21\u0E48)`
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: `\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D Telegram API \u0E44\u0E14\u0E49: ${err.message}`
    });
  }
});
app.post("/api/telegram/test-send", async (req, res) => {
  const { customMessage, botToken, chatId, topicThreadId, pinMessage, disableNotification, lotteryType: rawType } = req.body || {};
  const lotteryType = resolveLotteryType(rawType);
  const cfg = LOTTERY_CONFIGS[lotteryType];
  const draws = getAllDraws(lotteryType);
  const stats = computeComprehensiveStats(draws, /* @__PURE__ */ new Date(), lotteryType);
  const upcoming = getUpcomingLaoDraw(/* @__PURE__ */ new Date(), cfg.defaultDaysAheadPost, draws, lotteryType);
  const conv3D = stats.threeDigitConviction;
  const tokenToUse = getEffectiveTelegramToken(botToken);
  const chatIdToUse = getEffectiveTelegramChatId(chatId);
  let configChanged = false;
  const typedToken = botToken !== void 0 ? String(botToken).trim() : "";
  const typedChatId = chatId !== void 0 ? String(chatId).trim() : "";
  if (typedToken && typedToken !== telegramConfig.botToken) {
    telegramConfig.botToken = typedToken;
    configChanged = true;
  }
  if (typedChatId && typedChatId !== telegramConfig.chatId) {
    telegramConfig.chatId = typedChatId;
    configChanged = true;
  }
  if (topicThreadId !== void 0 && String(topicThreadId).trim() !== (telegramConfig.topicThreadId || "")) {
    telegramConfig.topicThreadId = String(topicThreadId).trim();
    configChanged = true;
  }
  if (pinMessage !== void 0 && Boolean(pinMessage) !== Boolean(telegramConfig.pinMessage)) {
    telegramConfig.pinMessage = Boolean(pinMessage);
    configChanged = true;
  }
  if (disableNotification !== void 0 && Boolean(disableNotification) !== Boolean(telegramConfig.disableNotification)) {
    telegramConfig.disableNotification = Boolean(disableNotification);
    configChanged = true;
  }
  if (configChanged) {
    delete telegramConfig.lastAttemptDate;
    telegramConfig.lastAttemptByType = {};
    saveTelegramConfig(telegramConfig);
  }
  const messageToSend = customMessage || buildDefaultTelegramMessage(upcoming, stats, lotteryType);
  const result = await dispatchTelegramNotification(messageToSend, chatIdToUse, tokenToUse, {
    topicThreadId,
    pinMessage,
    disableNotification
  });
  const newLog = {
    id: `tg_log_${Date.now()}`,
    sentAt: (/* @__PURE__ */ new Date()).toISOString(),
    lotteryType,
    drawDate: upcoming.drawDate,
    drawDateThai: `${cfg.flag} ${cfg.shortName} \u2022 ${upcoming.drawDateThai}`,
    status: result.success ? result.isSimulated ? "simulated" : "success" : "failed",
    recipient: chatIdToUse || (result.isSimulated ? "\u0E08\u0E33\u0E25\u0E2D\u0E07" : "Telegram Group"),
    numbersSummary: stats.singleDigit19Door.signalAction === "COOL_DOWN" ? `[${cfg.shortName} \u23F8\uFE0FCOOL-DOWN] \u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27 (PLAY \u0E2B\u0E25\u0E38\u0E14 ${stats.singleDigit19Door.circuitBreaker?.consecutivePlayMisses ?? 2} \u0E23\u0E2D\u0E1A\u0E15\u0E34\u0E14)` : `[${cfg.shortName} ${stats.singleDigit19Door.signalAction === "BET_STANDARD" ? "\u{1F7E2}PLAY" : stats.singleDigit19Door.signalAction === "BET_LIGHT" ? "\u{1F7E1}LIGHT" : "\u{1F534}SKIP"}] \u0E23\u0E39\u0E14: ${stats.singleDigit19Door.primaryPick.digit} (\u0E01\u0E31\u0E19 ${stats.singleDigit19Door.backupPick.digit}) | 3 \u0E15\u0E31\u0E27: ${conv3D.mainPick}`,
    messagePreview: messageToSend.replace(/<[^>]+>/g, "").slice(0, 120) + "...",
    error: result.success ? void 0 : result.message
  };
  telegramLogs.unshift(newLog);
  if (telegramLogs.length > 60) telegramLogs = telegramLogs.slice(0, 60);
  saveTelegramLogs(telegramLogs);
  res.json({
    ...result,
    log: newLog,
    logs: telegramLogs,
    config: telegramConfig,
    schedulerStatus: getTelegramSchedulerStatus()
  });
});
app.all("/api/telegram/cron-trigger", async (req, res) => {
  const force = req.query.force === "true" || req.body?.force === true;
  const rawType = req.query.type || req.body?.lotteryType;
  const lotteryType = rawType ? resolveLotteryType(rawType) : void 0;
  const rawSlot = String(req.query.slot || req.body?.slot || "").toLowerCase().trim();
  const slot = rawSlot === "morning" ? "morning" : rawSlot === "thai" ? "thai" : rawSlot === "predraw" ? "predraw" : rawSlot === "early" ? "early" : rawSlot === "lao" ? "lao" : void 0;
  const ua = String(req.headers["user-agent"] || "").toLowerCase();
  const isVercelCron = ua.includes("vercel-cron") || Boolean(req.headers["x-vercel-cron"]) || req.query.cron === "vercel";
  const syncTargetTypes = lotteryType ? [lotteryType] : slot === "morning" ? ["baac", "gsb"] : slot === "thai" || slot === "predraw" ? ["thai", "gsb", "baac"] : slot === "early" ? ["hanoi", "malay"] : slot === "lao" ? ["lao"] : [...ALL_LOTTERY_TYPES];
  await Promise.race([
    syncAllLotteriesFromLive({ force: false, types: syncTargetTypes }),
    new Promise((resolve) => setTimeout(resolve, 8e3))
  ]);
  const outcome = await runTelegramAutoScheduler({
    force,
    source: force ? "manual-force" : isVercelCron ? "vercel-cron" : "external-cron",
    lotteryType,
    slot,
    allowCronHourGrace: isVercelCron || Boolean(slot)
  });
  res.json({
    success: true,
    ...outcome,
    schedulerStatus: getTelegramSchedulerStatus(),
    config: telegramConfig,
    logs: telegramLogs,
    liveSyncStatus: liveSyncState
  });
});
app.all("/api/cron", async (req, res) => {
  const configuredSecret = (process.env.CRON_SECRET || "").trim();
  if (configuredSecret) {
    const authHeader = String(req.headers.authorization || "").trim();
    const cronHeader = String(req.headers["x-cron-secret"] || "").trim();
    if (authHeader !== `Bearer ${configuredSecret}` && cronHeader !== configuredSecret) {
      return res.status(401).json({ success: false, error: "Unauthorized cron trigger" });
    }
  }
  const bkk = getBangkokDateParts();
  const force = req.query.force === "true" || req.body?.force === true;
  const rawSlot = String(req.query.slot || req.body?.slot || "").toLowerCase().trim();
  const rawType = String(req.query.type || req.query.lottery || req.body?.lotteryType || "").toLowerCase().trim();
  let targetTypes = [];
  let resolvedSlot = rawSlot || "auto-window";
  if (rawType) {
    const allowed = new Set(ALL_LOTTERY_TYPES);
    targetTypes = Array.from(
      new Set(
        rawType.split(",").map((s) => s.trim()).filter((s) => allowed.has(s))
      )
    );
  } else if (rawSlot === "gsb" || rawSlot === "morning") {
    resolvedSlot = "gsb";
    targetTypes = bkk.dayOfMonth === 16 ? ["gsb", "baac"] : ["gsb"];
  } else if (rawSlot === "baac") {
    targetTypes = ["baac"];
  } else if (rawSlot === "thai") {
    targetTypes = ["thai"];
  } else if (rawSlot === "hanoi_malay" || rawSlot === "early") {
    resolvedSlot = "hanoi_malay";
    targetTypes = ["hanoi", "malay"];
  } else if (rawSlot === "lao") {
    targetTypes = ["lao"];
  } else {
    targetTypes = [...ALL_LOTTERY_TYPES];
  }
  const hasExplicitTarget = Boolean(rawType || rawSlot && rawSlot !== "all" && rawSlot !== "auto");
  const syncPromise = runPostDrawLiveSyncCheck({
    targetTypes,
    force,
    ignoreWindow: hasExplicitTarget
  });
  const synced = await Promise.race([
    syncPromise,
    new Promise(
      (resolve) => setTimeout(
        () => resolve(targetTypes.map((lt) => ({ lotteryType: lt, skipped: "timeout (8s)" }))),
        8e3
      )
    )
  ]);
  return res.json({
    success: true,
    timezone: "Asia/Bangkok (GMT+7)",
    bangkokDate: bkk.todayIso,
    bangkokTime: bkk.bangkokTimeLabel,
    slot: resolvedSlot,
    targetTypes,
    scheduleBkk: {
      gsb: POST_DRAW_FETCH_WINDOWS.gsb.cronTimeBkk,
      thai: POST_DRAW_FETCH_WINDOWS.thai.cronTimeBkk,
      hanoi_malay: "18:45 \u0E19. (\u0E17\u0E38\u0E01\u0E27\u0E31\u0E19 \u2022 \u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C \u0E1E/\u0E2A/\u0E2D\u0E32)",
      lao: POST_DRAW_FETCH_WINDOWS.lao.cronTimeBkk
    },
    synced,
    liveSyncStatus: liveSyncState
  });
});
app.get("/api/health", (_req, res) => {
  const bkk = getBangkokDateParts();
  res.json({
    ok: true,
    status: "healthy",
    timezone: "Asia/Bangkok (GMT+7)",
    bangkokTime: bkk.bangkokTimeLabel,
    runtime: isVercelRuntime ? "vercel-serverless" : "node-server",
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  app,
  fbConfig,
  isVercelRuntime,
  markStartupLiveSyncCompleted,
  runFacebookAutoPostCheck,
  runPostDrawLiveSyncCheck,
  runTelegramAutoScheduler,
  scheduledPosts,
  syncAllLotteriesFromLive,
  syncLotteryFromLiveSource
});
