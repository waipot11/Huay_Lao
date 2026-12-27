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
  buildDefaultTelegramMessage: () => buildDefaultTelegramMessage,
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
var import_crypto = __toESM(require("crypto"), 1);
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

// src/data/stockLotteryHistory.ts
var STOCK_HISTORICAL_DRAWS = {
  "stock_nikkei_m": [
    {
      "id": "stock_nikkei_m-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "051711",
      "fourDigits": "1711",
      "threeDigitsTop": "711",
      "twoDigitsTop": "11",
      "twoDigitsBottom": "48"
    },
    {
      "id": "stock_nikkei_m-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "034197",
      "fourDigits": "4197",
      "threeDigitsTop": "197",
      "twoDigitsTop": "97",
      "twoDigitsBottom": "63"
    },
    {
      "id": "stock_nikkei_m-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "148932",
      "fourDigits": "8932",
      "threeDigitsTop": "932",
      "twoDigitsTop": "32",
      "twoDigitsBottom": "56"
    },
    {
      "id": "stock_nikkei_m-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "123637",
      "fourDigits": "3637",
      "threeDigitsTop": "637",
      "twoDigitsTop": "37",
      "twoDigitsBottom": "02"
    },
    {
      "id": "stock_nikkei_m-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "035219",
      "fourDigits": "5219",
      "threeDigitsTop": "219",
      "twoDigitsTop": "19",
      "twoDigitsBottom": "23"
    },
    {
      "id": "stock_nikkei_m-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "952508",
      "fourDigits": "2508",
      "threeDigitsTop": "508",
      "twoDigitsTop": "08",
      "twoDigitsBottom": "97"
    },
    {
      "id": "stock_nikkei_m-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "748478",
      "fourDigits": "8478",
      "threeDigitsTop": "478",
      "twoDigitsTop": "78",
      "twoDigitsBottom": "43"
    },
    {
      "id": "stock_nikkei_m-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "830068",
      "fourDigits": "0068",
      "threeDigitsTop": "068",
      "twoDigitsTop": "68",
      "twoDigitsBottom": "88"
    },
    {
      "id": "stock_nikkei_m-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "877165",
      "fourDigits": "7165",
      "threeDigitsTop": "165",
      "twoDigitsTop": "65",
      "twoDigitsBottom": "04"
    },
    {
      "id": "stock_nikkei_m-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "788812",
      "fourDigits": "8812",
      "threeDigitsTop": "812",
      "twoDigitsTop": "12",
      "twoDigitsBottom": "92"
    },
    {
      "id": "stock_nikkei_m-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "963677",
      "fourDigits": "3677",
      "threeDigitsTop": "677",
      "twoDigitsTop": "77",
      "twoDigitsBottom": "78"
    },
    {
      "id": "stock_nikkei_m-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "943866",
      "fourDigits": "3866",
      "threeDigitsTop": "866",
      "twoDigitsTop": "66",
      "twoDigitsBottom": "67"
    },
    {
      "id": "stock_nikkei_m-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "935721",
      "fourDigits": "5721",
      "threeDigitsTop": "721",
      "twoDigitsTop": "21",
      "twoDigitsBottom": "15"
    },
    {
      "id": "stock_nikkei_m-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "991848",
      "fourDigits": "1848",
      "threeDigitsTop": "848",
      "twoDigitsTop": "48",
      "twoDigitsBottom": "25"
    },
    {
      "id": "stock_nikkei_m-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "125745",
      "fourDigits": "5745",
      "threeDigitsTop": "745",
      "twoDigitsTop": "45",
      "twoDigitsBottom": "45"
    },
    {
      "id": "stock_nikkei_m-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "146849",
      "fourDigits": "6849",
      "threeDigitsTop": "849",
      "twoDigitsTop": "49",
      "twoDigitsBottom": "76"
    },
    {
      "id": "stock_nikkei_m-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "135752",
      "fourDigits": "5752",
      "threeDigitsTop": "752",
      "twoDigitsTop": "52",
      "twoDigitsBottom": "67"
    },
    {
      "id": "stock_nikkei_m-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "045441",
      "fourDigits": "5441",
      "threeDigitsTop": "441",
      "twoDigitsTop": "41",
      "twoDigitsBottom": "66"
    },
    {
      "id": "stock_nikkei_m-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "946529",
      "fourDigits": "6529",
      "threeDigitsTop": "529",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "18"
    },
    {
      "id": "stock_nikkei_m-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "817204",
      "fourDigits": "7204",
      "threeDigitsTop": "204",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "88"
    },
    {
      "id": "stock_nikkei_m-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "788695",
      "fourDigits": "8695",
      "threeDigitsTop": "695",
      "twoDigitsTop": "95",
      "twoDigitsBottom": "33"
    },
    {
      "id": "stock_nikkei_m-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "671043",
      "fourDigits": "1043",
      "threeDigitsTop": "043",
      "twoDigitsTop": "43",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_nikkei_m-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "867579",
      "fourDigits": "7579",
      "threeDigitsTop": "579",
      "twoDigitsTop": "79",
      "twoDigitsBottom": "14"
    },
    {
      "id": "stock_nikkei_m-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "677504",
      "fourDigits": "7504",
      "threeDigitsTop": "504",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "17"
    },
    {
      "id": "stock_nikkei_m-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "914087",
      "fourDigits": "4087",
      "threeDigitsTop": "087",
      "twoDigitsTop": "87",
      "twoDigitsBottom": "59"
    },
    {
      "id": "stock_nikkei_m-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "869654",
      "fourDigits": "9654",
      "threeDigitsTop": "654",
      "twoDigitsTop": "54",
      "twoDigitsBottom": "89"
    },
    {
      "id": "stock_nikkei_m-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "895667",
      "fourDigits": "5667",
      "threeDigitsTop": "667",
      "twoDigitsTop": "67",
      "twoDigitsBottom": "35"
    },
    {
      "id": "stock_nikkei_m-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "018250",
      "fourDigits": "8250",
      "threeDigitsTop": "250",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "85"
    },
    {
      "id": "stock_nikkei_m-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "181672",
      "fourDigits": "1672",
      "threeDigitsTop": "672",
      "twoDigitsTop": "72",
      "twoDigitsBottom": "36"
    },
    {
      "id": "stock_nikkei_m-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "171416",
      "fourDigits": "1416",
      "threeDigitsTop": "416",
      "twoDigitsTop": "16",
      "twoDigitsBottom": "57"
    },
    {
      "id": "stock_nikkei_m-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "094248",
      "fourDigits": "4248",
      "threeDigitsTop": "248",
      "twoDigitsTop": "48",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_nikkei_m-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "047578",
      "fourDigits": "7578",
      "threeDigitsTop": "578",
      "twoDigitsTop": "78",
      "twoDigitsBottom": "28"
    },
    {
      "id": "stock_nikkei_m-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "941134",
      "fourDigits": "1134",
      "threeDigitsTop": "134",
      "twoDigitsTop": "34",
      "twoDigitsBottom": "57"
    },
    {
      "id": "stock_nikkei_m-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "785861",
      "fourDigits": "5861",
      "threeDigitsTop": "861",
      "twoDigitsTop": "61",
      "twoDigitsBottom": "29"
    },
    {
      "id": "stock_nikkei_m-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "191351",
      "fourDigits": "1351",
      "threeDigitsTop": "351",
      "twoDigitsTop": "51",
      "twoDigitsBottom": "12"
    },
    {
      "id": "stock_nikkei_m-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "083536",
      "fourDigits": "3536",
      "threeDigitsTop": "536",
      "twoDigitsTop": "36",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_nikkei_m-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "309511",
      "fourDigits": "9511",
      "threeDigitsTop": "511",
      "twoDigitsTop": "11",
      "twoDigitsBottom": "00"
    },
    {
      "id": "stock_nikkei_m-2026-10-30",
      "drawDate": "2026-10-30",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "301978",
      "fourDigits": "1978",
      "threeDigitsTop": "978",
      "twoDigitsTop": "78",
      "twoDigitsBottom": "69"
    },
    {
      "id": "stock_nikkei_m-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "413128",
      "fourDigits": "3128",
      "threeDigitsTop": "128",
      "twoDigitsTop": "28",
      "twoDigitsBottom": "09"
    },
    {
      "id": "stock_nikkei_m-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "406710",
      "fourDigits": "6710",
      "threeDigitsTop": "710",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "73"
    },
    {
      "id": "stock_nikkei_m-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "338129",
      "fourDigits": "8129",
      "threeDigitsTop": "129",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "64"
    },
    {
      "id": "stock_nikkei_m-2026-10-26",
      "drawDate": "2026-10-26",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "221466",
      "fourDigits": "1466",
      "threeDigitsTop": "466",
      "twoDigitsTop": "66",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_nikkei_m-2026-10-23",
      "drawDate": "2026-10-23",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 23 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "182526",
      "fourDigits": "2526",
      "threeDigitsTop": "526",
      "twoDigitsTop": "26",
      "twoDigitsBottom": "58"
    },
    {
      "id": "stock_nikkei_m-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "391743",
      "fourDigits": "1743",
      "threeDigitsTop": "743",
      "twoDigitsTop": "43",
      "twoDigitsBottom": "81"
    },
    {
      "id": "stock_nikkei_m-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "482355",
      "fourDigits": "2355",
      "threeDigitsTop": "355",
      "twoDigitsTop": "55",
      "twoDigitsBottom": "13"
    },
    {
      "id": "stock_nikkei_m-2026-10-20",
      "drawDate": "2026-10-20",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 20 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "451235",
      "fourDigits": "1235",
      "threeDigitsTop": "235",
      "twoDigitsTop": "35",
      "twoDigitsBottom": "35"
    },
    {
      "id": "stock_nikkei_m-2026-10-19",
      "drawDate": "2026-10-19",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 19 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "453403",
      "fourDigits": "3403",
      "threeDigitsTop": "403",
      "twoDigitsTop": "03",
      "twoDigitsBottom": "26"
    },
    {
      "id": "stock_nikkei_m-2026-10-16",
      "drawDate": "2026-10-16",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 16 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "555068",
      "fourDigits": "5068",
      "threeDigitsTop": "068",
      "twoDigitsTop": "68",
      "twoDigitsBottom": "73"
    },
    {
      "id": "stock_nikkei_m-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "448906",
      "fourDigits": "8906",
      "threeDigitsTop": "906",
      "twoDigitsTop": "06",
      "twoDigitsBottom": "23"
    },
    {
      "id": "stock_nikkei_m-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "819313",
      "fourDigits": "9313",
      "threeDigitsTop": "313",
      "twoDigitsTop": "13",
      "twoDigitsBottom": "61"
    },
    {
      "id": "stock_nikkei_m-2026-10-13",
      "drawDate": "2026-10-13",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 13 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "729239",
      "fourDigits": "9239",
      "threeDigitsTop": "239",
      "twoDigitsTop": "39",
      "twoDigitsBottom": "53"
    },
    {
      "id": "stock_nikkei_m-2026-10-09",
      "drawDate": "2026-10-09",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 9 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "851230",
      "fourDigits": "1230",
      "threeDigitsTop": "230",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "81"
    },
    {
      "id": "stock_nikkei_m-2026-10-08",
      "drawDate": "2026-10-08",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 8 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "937340",
      "fourDigits": "7340",
      "threeDigitsTop": "340",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "31"
    },
    {
      "id": "stock_nikkei_m-2026-10-07",
      "drawDate": "2026-10-07",
      "drawDateThai": "\u0E1E\u0E38\u0E18 7 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "007413",
      "fourDigits": "7413",
      "threeDigitsTop": "413",
      "twoDigitsTop": "13",
      "twoDigitsBottom": "84"
    },
    {
      "id": "stock_nikkei_m-2026-10-06",
      "drawDate": "2026-10-06",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 6 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "008153",
      "fourDigits": "8153",
      "threeDigitsTop": "153",
      "twoDigitsTop": "53",
      "twoDigitsBottom": "67"
    },
    {
      "id": "stock_nikkei_m-2026-10-05",
      "drawDate": "2026-10-05",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 5 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "003761",
      "fourDigits": "3761",
      "threeDigitsTop": "761",
      "twoDigitsTop": "61",
      "twoDigitsBottom": "15"
    },
    {
      "id": "stock_nikkei_m-2026-10-02",
      "drawDate": "2026-10-02",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 2 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "832672",
      "fourDigits": "2672",
      "threeDigitsTop": "672",
      "twoDigitsTop": "72",
      "twoDigitsBottom": "00"
    },
    {
      "id": "stock_nikkei_m-2026-10-01",
      "drawDate": "2026-10-01",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 1 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "835581",
      "fourDigits": "5581",
      "threeDigitsTop": "581",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "09"
    }
  ],
  "stock_china_m": [
    {
      "id": "stock_china_m-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "045879",
      "fourDigits": "5879",
      "threeDigitsTop": "879",
      "twoDigitsTop": "79",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_china_m-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "054635",
      "fourDigits": "4635",
      "threeDigitsTop": "635",
      "twoDigitsTop": "35",
      "twoDigitsBottom": "02"
    },
    {
      "id": "stock_china_m-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "070273",
      "fourDigits": "0273",
      "threeDigitsTop": "273",
      "twoDigitsTop": "73",
      "twoDigitsBottom": "30"
    },
    {
      "id": "stock_china_m-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "086237",
      "fourDigits": "6237",
      "threeDigitsTop": "237",
      "twoDigitsTop": "37",
      "twoDigitsBottom": "82"
    },
    {
      "id": "stock_china_m-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "080129",
      "fourDigits": "0129",
      "threeDigitsTop": "129",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "94"
    },
    {
      "id": "stock_china_m-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "082390",
      "fourDigits": "2390",
      "threeDigitsTop": "390",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "71"
    },
    {
      "id": "stock_china_m-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "085652",
      "fourDigits": "5652",
      "threeDigitsTop": "652",
      "twoDigitsTop": "52",
      "twoDigitsBottom": "65"
    },
    {
      "id": "stock_china_m-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "070492",
      "fourDigits": "0492",
      "threeDigitsTop": "492",
      "twoDigitsTop": "92",
      "twoDigitsBottom": "96"
    },
    {
      "id": "stock_china_m-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "076106",
      "fourDigits": "6106",
      "threeDigitsTop": "106",
      "twoDigitsTop": "06",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_china_m-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "058913",
      "fourDigits": "8913",
      "threeDigitsTop": "913",
      "twoDigitsTop": "13",
      "twoDigitsBottom": "96"
    },
    {
      "id": "stock_china_m-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "091748",
      "fourDigits": "1748",
      "threeDigitsTop": "748",
      "twoDigitsTop": "48",
      "twoDigitsBottom": "03"
    },
    {
      "id": "stock_china_m-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "061893",
      "fourDigits": "1893",
      "threeDigitsTop": "893",
      "twoDigitsTop": "93",
      "twoDigitsBottom": "25"
    },
    {
      "id": "stock_china_m-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "078341",
      "fourDigits": "8341",
      "threeDigitsTop": "341",
      "twoDigitsTop": "41",
      "twoDigitsBottom": "17"
    },
    {
      "id": "stock_china_m-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "064495",
      "fourDigits": "4495",
      "threeDigitsTop": "495",
      "twoDigitsTop": "95",
      "twoDigitsBottom": "11"
    },
    {
      "id": "stock_china_m-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "089508",
      "fourDigits": "9508",
      "threeDigitsTop": "508",
      "twoDigitsTop": "08",
      "twoDigitsBottom": "12"
    },
    {
      "id": "stock_china_m-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "110634",
      "fourDigits": "0634",
      "threeDigitsTop": "634",
      "twoDigitsTop": "34",
      "twoDigitsBottom": "91"
    },
    {
      "id": "stock_china_m-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "104694",
      "fourDigits": "4694",
      "threeDigitsTop": "694",
      "twoDigitsTop": "94",
      "twoDigitsBottom": "48"
    },
    {
      "id": "stock_china_m-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "102122",
      "fourDigits": "2122",
      "threeDigitsTop": "122",
      "twoDigitsTop": "22",
      "twoDigitsBottom": "52"
    },
    {
      "id": "stock_china_m-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "106700",
      "fourDigits": "6700",
      "threeDigitsTop": "700",
      "twoDigitsTop": "00",
      "twoDigitsBottom": "98"
    },
    {
      "id": "stock_china_m-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "030140",
      "fourDigits": "0140",
      "threeDigitsTop": "140",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "36"
    },
    {
      "id": "stock_china_m-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "010172",
      "fourDigits": "0172",
      "threeDigitsTop": "172",
      "twoDigitsTop": "72",
      "twoDigitsBottom": "36"
    },
    {
      "id": "stock_china_m-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "030000",
      "fourDigits": "0000",
      "threeDigitsTop": "000",
      "twoDigitsTop": "00",
      "twoDigitsBottom": "59"
    },
    {
      "id": "stock_china_m-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "055087",
      "fourDigits": "5087",
      "threeDigitsTop": "087",
      "twoDigitsTop": "87",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_china_m-2026-11-23",
      "drawDate": "2026-11-23",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "028058",
      "fourDigits": "8058",
      "threeDigitsTop": "058",
      "twoDigitsTop": "58",
      "twoDigitsBottom": "19"
    },
    {
      "id": "stock_china_m-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "036576",
      "fourDigits": "6576",
      "threeDigitsTop": "576",
      "twoDigitsTop": "76",
      "twoDigitsBottom": "44"
    },
    {
      "id": "stock_china_m-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "060452",
      "fourDigits": "0452",
      "threeDigitsTop": "452",
      "twoDigitsTop": "52",
      "twoDigitsBottom": "89"
    },
    {
      "id": "stock_china_m-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "055859",
      "fourDigits": "5859",
      "threeDigitsTop": "859",
      "twoDigitsTop": "59",
      "twoDigitsBottom": "93"
    },
    {
      "id": "stock_china_m-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "076488",
      "fourDigits": "6488",
      "threeDigitsTop": "488",
      "twoDigitsTop": "88",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_china_m-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "082537",
      "fourDigits": "2537",
      "threeDigitsTop": "537",
      "twoDigitsTop": "37",
      "twoDigitsBottom": "42"
    },
    {
      "id": "stock_china_m-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "113540",
      "fourDigits": "3540",
      "threeDigitsTop": "540",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "58"
    },
    {
      "id": "stock_china_m-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "139686",
      "fourDigits": "9686",
      "threeDigitsTop": "686",
      "twoDigitsTop": "86",
      "twoDigitsBottom": "12"
    },
    {
      "id": "stock_china_m-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "125367",
      "fourDigits": "5367",
      "threeDigitsTop": "367",
      "twoDigitsTop": "67",
      "twoDigitsBottom": "13"
    },
    {
      "id": "stock_china_m-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "122966",
      "fourDigits": "2966",
      "threeDigitsTop": "966",
      "twoDigitsTop": "66",
      "twoDigitsBottom": "17"
    },
    {
      "id": "stock_china_m-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "120625",
      "fourDigits": "0625",
      "threeDigitsTop": "625",
      "twoDigitsTop": "25",
      "twoDigitsBottom": "46"
    },
    {
      "id": "stock_china_m-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "121695",
      "fourDigits": "1695",
      "threeDigitsTop": "695",
      "twoDigitsTop": "95",
      "twoDigitsBottom": "14"
    },
    {
      "id": "stock_china_m-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "149877",
      "fourDigits": "9877",
      "threeDigitsTop": "877",
      "twoDigitsTop": "77",
      "twoDigitsBottom": "08"
    },
    {
      "id": "stock_china_m-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "089191",
      "fourDigits": "9191",
      "threeDigitsTop": "191",
      "twoDigitsTop": "91",
      "twoDigitsBottom": "92"
    },
    {
      "id": "stock_china_m-2026-11-03",
      "drawDate": "2026-11-03",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 3 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "099307",
      "fourDigits": "9307",
      "threeDigitsTop": "307",
      "twoDigitsTop": "07",
      "twoDigitsBottom": "61"
    },
    {
      "id": "stock_china_m-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "109239",
      "fourDigits": "9239",
      "threeDigitsTop": "239",
      "twoDigitsTop": "39",
      "twoDigitsBottom": "61"
    },
    {
      "id": "stock_china_m-2026-10-30",
      "drawDate": "2026-10-30",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "107308",
      "fourDigits": "7308",
      "threeDigitsTop": "308",
      "twoDigitsTop": "08",
      "twoDigitsBottom": "12"
    },
    {
      "id": "stock_china_m-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "118089",
      "fourDigits": "8089",
      "threeDigitsTop": "089",
      "twoDigitsTop": "89",
      "twoDigitsBottom": "29"
    },
    {
      "id": "stock_china_m-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "147004",
      "fourDigits": "7004",
      "threeDigitsTop": "004",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "30"
    },
    {
      "id": "stock_china_m-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "149644",
      "fourDigits": "9644",
      "threeDigitsTop": "644",
      "twoDigitsTop": "44",
      "twoDigitsBottom": "94"
    },
    {
      "id": "stock_china_m-2026-10-26",
      "drawDate": "2026-10-26",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "155172",
      "fourDigits": "5172",
      "threeDigitsTop": "172",
      "twoDigitsTop": "72",
      "twoDigitsBottom": "11"
    },
    {
      "id": "stock_china_m-2026-10-23",
      "drawDate": "2026-10-23",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 23 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "117585",
      "fourDigits": "7585",
      "threeDigitsTop": "585",
      "twoDigitsTop": "85",
      "twoDigitsBottom": "47"
    },
    {
      "id": "stock_china_m-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "149607",
      "fourDigits": "9607",
      "threeDigitsTop": "607",
      "twoDigitsTop": "07",
      "twoDigitsBottom": "28"
    },
    {
      "id": "stock_china_m-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "176497",
      "fourDigits": "6497",
      "threeDigitsTop": "497",
      "twoDigitsTop": "97",
      "twoDigitsBottom": "32"
    },
    {
      "id": "stock_china_m-2026-10-20",
      "drawDate": "2026-10-20",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 20 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "183888",
      "fourDigits": "3888",
      "threeDigitsTop": "888",
      "twoDigitsTop": "88",
      "twoDigitsBottom": "46"
    },
    {
      "id": "stock_china_m-2026-10-19",
      "drawDate": "2026-10-19",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 19 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "178132",
      "fourDigits": "8132",
      "threeDigitsTop": "132",
      "twoDigitsTop": "32",
      "twoDigitsBottom": "14"
    },
    {
      "id": "stock_china_m-2026-10-16",
      "drawDate": "2026-10-16",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 16 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "195707",
      "fourDigits": "5707",
      "threeDigitsTop": "707",
      "twoDigitsTop": "07",
      "twoDigitsBottom": "28"
    },
    {
      "id": "stock_china_m-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "177346",
      "fourDigits": "7346",
      "threeDigitsTop": "346",
      "twoDigitsTop": "46",
      "twoDigitsBottom": "13"
    },
    {
      "id": "stock_china_m-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "229059",
      "fourDigits": "9059",
      "threeDigitsTop": "059",
      "twoDigitsTop": "59",
      "twoDigitsBottom": "11"
    },
    {
      "id": "stock_china_m-2026-10-13",
      "drawDate": "2026-10-13",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 13 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "228840",
      "fourDigits": "8840",
      "threeDigitsTop": "840",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "47"
    },
    {
      "id": "stock_china_m-2026-10-12",
      "drawDate": "2026-10-12",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 12 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "251210",
      "fourDigits": "1210",
      "threeDigitsTop": "210",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "76"
    },
    {
      "id": "stock_china_m-2026-10-09",
      "drawDate": "2026-10-09",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 9 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "235656",
      "fourDigits": "5656",
      "threeDigitsTop": "656",
      "twoDigitsTop": "56",
      "twoDigitsBottom": "34"
    },
    {
      "id": "stock_china_m-2026-10-08",
      "drawDate": "2026-10-08",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 8 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "272771",
      "fourDigits": "2771",
      "threeDigitsTop": "771",
      "twoDigitsTop": "71",
      "twoDigitsBottom": "91"
    },
    {
      "id": "stock_china_m-2026-09-30",
      "drawDate": "2026-09-30",
      "drawDateThai": "\u0E1E\u0E38\u0E18 30 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "289461",
      "fourDigits": "9461",
      "threeDigitsTop": "461",
      "twoDigitsTop": "61",
      "twoDigitsBottom": "34"
    },
    {
      "id": "stock_china_m-2026-09-29",
      "drawDate": "2026-09-29",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 29 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "291178",
      "fourDigits": "1178",
      "threeDigitsTop": "178",
      "twoDigitsTop": "78",
      "twoDigitsBottom": "03"
    }
  ],
  "stock_hangseng_m": [
    {
      "id": "stock_hangseng_m-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "267488",
      "fourDigits": "7488",
      "threeDigitsTop": "488",
      "twoDigitsTop": "88",
      "twoDigitsBottom": "39"
    },
    {
      "id": "stock_hangseng_m-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "270779",
      "fourDigits": "0779",
      "threeDigitsTop": "779",
      "twoDigitsTop": "79",
      "twoDigitsBottom": "11"
    },
    {
      "id": "stock_hangseng_m-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "226257",
      "fourDigits": "6257",
      "threeDigitsTop": "257",
      "twoDigitsTop": "57",
      "twoDigitsBottom": "77"
    },
    {
      "id": "stock_hangseng_m-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "220126",
      "fourDigits": "0126",
      "threeDigitsTop": "126",
      "twoDigitsTop": "26",
      "twoDigitsBottom": "62"
    },
    {
      "id": "stock_hangseng_m-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "205465",
      "fourDigits": "5465",
      "threeDigitsTop": "465",
      "twoDigitsTop": "65",
      "twoDigitsBottom": "98"
    },
    {
      "id": "stock_hangseng_m-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "191682",
      "fourDigits": "1682",
      "threeDigitsTop": "682",
      "twoDigitsTop": "82",
      "twoDigitsBottom": "99"
    },
    {
      "id": "stock_hangseng_m-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "194349",
      "fourDigits": "4349",
      "threeDigitsTop": "349",
      "twoDigitsTop": "49",
      "twoDigitsBottom": "87"
    },
    {
      "id": "stock_hangseng_m-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "205641",
      "fourDigits": "5641",
      "threeDigitsTop": "641",
      "twoDigitsTop": "41",
      "twoDigitsBottom": "96"
    },
    {
      "id": "stock_hangseng_m-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "226556",
      "fourDigits": "6556",
      "threeDigitsTop": "556",
      "twoDigitsTop": "56",
      "twoDigitsBottom": "15"
    },
    {
      "id": "stock_hangseng_m-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "219036",
      "fourDigits": "9036",
      "threeDigitsTop": "036",
      "twoDigitsTop": "36",
      "twoDigitsBottom": "07"
    },
    {
      "id": "stock_hangseng_m-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "243960",
      "fourDigits": "3960",
      "threeDigitsTop": "960",
      "twoDigitsTop": "60",
      "twoDigitsBottom": "69"
    },
    {
      "id": "stock_hangseng_m-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "232493",
      "fourDigits": "2493",
      "threeDigitsTop": "493",
      "twoDigitsTop": "93",
      "twoDigitsBottom": "85"
    },
    {
      "id": "stock_hangseng_m-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "258445",
      "fourDigits": "8445",
      "threeDigitsTop": "445",
      "twoDigitsTop": "45",
      "twoDigitsBottom": "59"
    },
    {
      "id": "stock_hangseng_m-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "226678",
      "fourDigits": "6678",
      "threeDigitsTop": "678",
      "twoDigitsTop": "78",
      "twoDigitsBottom": "74"
    },
    {
      "id": "stock_hangseng_m-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "240008",
      "fourDigits": "0008",
      "threeDigitsTop": "008",
      "twoDigitsTop": "08",
      "twoDigitsBottom": "54"
    },
    {
      "id": "stock_hangseng_m-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "247238",
      "fourDigits": "7238",
      "threeDigitsTop": "238",
      "twoDigitsTop": "38",
      "twoDigitsBottom": "97"
    },
    {
      "id": "stock_hangseng_m-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "255064",
      "fourDigits": "5064",
      "threeDigitsTop": "064",
      "twoDigitsTop": "64",
      "twoDigitsBottom": "25"
    },
    {
      "id": "stock_hangseng_m-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "272583",
      "fourDigits": "2583",
      "threeDigitsTop": "583",
      "twoDigitsTop": "83",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_hangseng_m-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "287074",
      "fourDigits": "7074",
      "threeDigitsTop": "074",
      "twoDigitsTop": "74",
      "twoDigitsBottom": "97"
    },
    {
      "id": "stock_hangseng_m-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "241644",
      "fourDigits": "1644",
      "threeDigitsTop": "644",
      "twoDigitsTop": "44",
      "twoDigitsBottom": "56"
    },
    {
      "id": "stock_hangseng_m-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "237381",
      "fourDigits": "7381",
      "threeDigitsTop": "381",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_hangseng_m-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "226568",
      "fourDigits": "6568",
      "threeDigitsTop": "568",
      "twoDigitsTop": "68",
      "twoDigitsBottom": "03"
    },
    {
      "id": "stock_hangseng_m-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "229594",
      "fourDigits": "9594",
      "threeDigitsTop": "594",
      "twoDigitsTop": "94",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_hangseng_m-2026-11-23",
      "drawDate": "2026-11-23",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "226710",
      "fourDigits": "6710",
      "threeDigitsTop": "710",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_hangseng_m-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "245191",
      "fourDigits": "5191",
      "threeDigitsTop": "191",
      "twoDigitsTop": "91",
      "twoDigitsBottom": "71"
    },
    {
      "id": "stock_hangseng_m-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "285546",
      "fourDigits": "5546",
      "threeDigitsTop": "546",
      "twoDigitsTop": "46",
      "twoDigitsBottom": "29"
    },
    {
      "id": "stock_hangseng_m-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "324148",
      "fourDigits": "4148",
      "threeDigitsTop": "148",
      "twoDigitsTop": "48",
      "twoDigitsBottom": "69"
    },
    {
      "id": "stock_hangseng_m-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "357161",
      "fourDigits": "7161",
      "threeDigitsTop": "161",
      "twoDigitsTop": "61",
      "twoDigitsBottom": "23"
    },
    {
      "id": "stock_hangseng_m-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "383544",
      "fourDigits": "3544",
      "threeDigitsTop": "544",
      "twoDigitsTop": "44",
      "twoDigitsBottom": "84"
    },
    {
      "id": "stock_hangseng_m-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "378648",
      "fourDigits": "8648",
      "threeDigitsTop": "648",
      "twoDigitsTop": "48",
      "twoDigitsBottom": "07"
    },
    {
      "id": "stock_hangseng_m-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "409289",
      "fourDigits": "9289",
      "threeDigitsTop": "289",
      "twoDigitsTop": "89",
      "twoDigitsBottom": "03"
    },
    {
      "id": "stock_hangseng_m-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "435269",
      "fourDigits": "5269",
      "threeDigitsTop": "269",
      "twoDigitsTop": "69",
      "twoDigitsBottom": "35"
    },
    {
      "id": "stock_hangseng_m-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "451887",
      "fourDigits": "1887",
      "threeDigitsTop": "887",
      "twoDigitsTop": "87",
      "twoDigitsBottom": "92"
    },
    {
      "id": "stock_hangseng_m-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "453115",
      "fourDigits": "3115",
      "threeDigitsTop": "115",
      "twoDigitsTop": "15",
      "twoDigitsBottom": "29"
    },
    {
      "id": "stock_hangseng_m-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "453333",
      "fourDigits": "3333",
      "threeDigitsTop": "333",
      "twoDigitsTop": "33",
      "twoDigitsBottom": "65"
    },
    {
      "id": "stock_hangseng_m-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "465903",
      "fourDigits": "5903",
      "threeDigitsTop": "903",
      "twoDigitsTop": "03",
      "twoDigitsBottom": "53"
    },
    {
      "id": "stock_hangseng_m-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "352966",
      "fourDigits": "2966",
      "threeDigitsTop": "966",
      "twoDigitsTop": "66",
      "twoDigitsBottom": "69"
    },
    {
      "id": "stock_hangseng_m-2026-11-03",
      "drawDate": "2026-11-03",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 3 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "351529",
      "fourDigits": "1529",
      "threeDigitsTop": "529",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "97"
    },
    {
      "id": "stock_hangseng_m-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "343741",
      "fourDigits": "3741",
      "threeDigitsTop": "741",
      "twoDigitsTop": "41",
      "twoDigitsBottom": "99"
    },
    {
      "id": "stock_hangseng_m-2026-10-30",
      "drawDate": "2026-10-30",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "333566",
      "fourDigits": "3566",
      "threeDigitsTop": "566",
      "twoDigitsTop": "66",
      "twoDigitsBottom": "01"
    },
    {
      "id": "stock_hangseng_m-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "310671",
      "fourDigits": "0671",
      "threeDigitsTop": "671",
      "twoDigitsTop": "71",
      "twoDigitsBottom": "88"
    },
    {
      "id": "stock_hangseng_m-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "314064",
      "fourDigits": "4064",
      "threeDigitsTop": "064",
      "twoDigitsTop": "64",
      "twoDigitsBottom": "32"
    },
    {
      "id": "stock_hangseng_m-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "318040",
      "fourDigits": "8040",
      "threeDigitsTop": "040",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "41"
    },
    {
      "id": "stock_hangseng_m-2026-10-26",
      "drawDate": "2026-10-26",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "319394",
      "fourDigits": "9394",
      "threeDigitsTop": "394",
      "twoDigitsTop": "94",
      "twoDigitsBottom": "57"
    },
    {
      "id": "stock_hangseng_m-2026-10-23",
      "drawDate": "2026-10-23",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 23 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "306679",
      "fourDigits": "6679",
      "threeDigitsTop": "679",
      "twoDigitsTop": "79",
      "twoDigitsBottom": "11"
    },
    {
      "id": "stock_hangseng_m-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "297193",
      "fourDigits": "7193",
      "threeDigitsTop": "193",
      "twoDigitsTop": "93",
      "twoDigitsBottom": "94"
    },
    {
      "id": "stock_hangseng_m-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "378427",
      "fourDigits": "8427",
      "threeDigitsTop": "427",
      "twoDigitsTop": "27",
      "twoDigitsBottom": "47"
    },
    {
      "id": "stock_hangseng_m-2026-10-20",
      "drawDate": "2026-10-20",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 20 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "395693",
      "fourDigits": "5693",
      "threeDigitsTop": "693",
      "twoDigitsTop": "93",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_hangseng_m-2026-10-16",
      "drawDate": "2026-10-16",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 16 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "435369",
      "fourDigits": "5369",
      "threeDigitsTop": "369",
      "twoDigitsTop": "69",
      "twoDigitsBottom": "97"
    },
    {
      "id": "stock_hangseng_m-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "395558",
      "fourDigits": "5558",
      "threeDigitsTop": "558",
      "twoDigitsTop": "58",
      "twoDigitsBottom": "59"
    },
    {
      "id": "stock_hangseng_m-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "438495",
      "fourDigits": "8495",
      "threeDigitsTop": "495",
      "twoDigitsTop": "95",
      "twoDigitsBottom": "73"
    },
    {
      "id": "stock_hangseng_m-2026-10-13",
      "drawDate": "2026-10-13",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 13 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "417605",
      "fourDigits": "7605",
      "threeDigitsTop": "605",
      "twoDigitsTop": "05",
      "twoDigitsBottom": "15"
    },
    {
      "id": "stock_hangseng_m-2026-10-12",
      "drawDate": "2026-10-12",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 12 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "425370",
      "fourDigits": "5370",
      "threeDigitsTop": "370",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "35"
    },
    {
      "id": "stock_hangseng_m-2026-10-09",
      "drawDate": "2026-10-09",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 9 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "404571",
      "fourDigits": "4571",
      "threeDigitsTop": "571",
      "twoDigitsTop": "71",
      "twoDigitsBottom": "92"
    },
    {
      "id": "stock_hangseng_m-2026-10-08",
      "drawDate": "2026-10-08",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 8 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "396331",
      "fourDigits": "6331",
      "threeDigitsTop": "331",
      "twoDigitsTop": "31",
      "twoDigitsBottom": "19"
    },
    {
      "id": "stock_hangseng_m-2026-10-07",
      "drawDate": "2026-10-07",
      "drawDateThai": "\u0E1E\u0E38\u0E18 7 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "415190",
      "fourDigits": "5190",
      "threeDigitsTop": "190",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "66"
    },
    {
      "id": "stock_hangseng_m-2026-10-06",
      "drawDate": "2026-10-06",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 6 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "422847",
      "fourDigits": "2847",
      "threeDigitsTop": "847",
      "twoDigitsTop": "47",
      "twoDigitsBottom": "13"
    },
    {
      "id": "stock_hangseng_m-2026-10-05",
      "drawDate": "2026-10-05",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 5 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "395228",
      "fourDigits": "5228",
      "threeDigitsTop": "228",
      "twoDigitsTop": "28",
      "twoDigitsBottom": "01"
    }
  ],
  "stock_taiwan": [
    {
      "id": "stock_taiwan-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "804002",
      "fourDigits": "4002",
      "threeDigitsTop": "002",
      "twoDigitsTop": "02",
      "twoDigitsBottom": "89"
    },
    {
      "id": "stock_taiwan-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "727113",
      "fourDigits": "7113",
      "threeDigitsTop": "113",
      "twoDigitsTop": "13",
      "twoDigitsBottom": "36"
    },
    {
      "id": "stock_taiwan-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "866749",
      "fourDigits": "6749",
      "threeDigitsTop": "749",
      "twoDigitsTop": "49",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_taiwan-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "952069",
      "fourDigits": "2069",
      "threeDigitsTop": "069",
      "twoDigitsTop": "69",
      "twoDigitsBottom": "31"
    },
    {
      "id": "stock_taiwan-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "843738",
      "fourDigits": "3738",
      "threeDigitsTop": "738",
      "twoDigitsTop": "38",
      "twoDigitsBottom": "15"
    },
    {
      "id": "stock_taiwan-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "826723",
      "fourDigits": "6723",
      "threeDigitsTop": "723",
      "twoDigitsTop": "23",
      "twoDigitsBottom": "71"
    },
    {
      "id": "stock_taiwan-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "686652",
      "fourDigits": "6652",
      "threeDigitsTop": "652",
      "twoDigitsTop": "52",
      "twoDigitsBottom": "46"
    },
    {
      "id": "stock_taiwan-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "610206",
      "fourDigits": "0206",
      "threeDigitsTop": "206",
      "twoDigitsTop": "06",
      "twoDigitsBottom": "11"
    },
    {
      "id": "stock_taiwan-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "702817",
      "fourDigits": "2817",
      "threeDigitsTop": "817",
      "twoDigitsTop": "17",
      "twoDigitsBottom": "78"
    },
    {
      "id": "stock_taiwan-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "681439",
      "fourDigits": "1439",
      "threeDigitsTop": "439",
      "twoDigitsTop": "39",
      "twoDigitsBottom": "73"
    },
    {
      "id": "stock_taiwan-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "888012",
      "fourDigits": "8012",
      "threeDigitsTop": "012",
      "twoDigitsTop": "12",
      "twoDigitsBottom": "83"
    },
    {
      "id": "stock_taiwan-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "863329",
      "fourDigits": "3329",
      "threeDigitsTop": "329",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "52"
    },
    {
      "id": "stock_taiwan-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "897681",
      "fourDigits": "7681",
      "threeDigitsTop": "681",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "53"
    },
    {
      "id": "stock_taiwan-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "888628",
      "fourDigits": "8628",
      "threeDigitsTop": "628",
      "twoDigitsTop": "28",
      "twoDigitsBottom": "18"
    },
    {
      "id": "stock_taiwan-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "096346",
      "fourDigits": "6346",
      "threeDigitsTop": "346",
      "twoDigitsTop": "46",
      "twoDigitsBottom": "63"
    },
    {
      "id": "stock_taiwan-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "204309",
      "fourDigits": "4309",
      "threeDigitsTop": "309",
      "twoDigitsTop": "09",
      "twoDigitsBottom": "08"
    },
    {
      "id": "stock_taiwan-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "125201",
      "fourDigits": "5201",
      "threeDigitsTop": "201",
      "twoDigitsTop": "01",
      "twoDigitsBottom": "03"
    },
    {
      "id": "stock_taiwan-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "154004",
      "fourDigits": "4004",
      "threeDigitsTop": "004",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "49"
    },
    {
      "id": "stock_taiwan-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "111955",
      "fourDigits": "1955",
      "threeDigitsTop": "955",
      "twoDigitsTop": "55",
      "twoDigitsBottom": "47"
    },
    {
      "id": "stock_taiwan-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "930808",
      "fourDigits": "0808",
      "threeDigitsTop": "808",
      "twoDigitsTop": "08",
      "twoDigitsBottom": "27"
    },
    {
      "id": "stock_taiwan-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "915181",
      "fourDigits": "5181",
      "threeDigitsTop": "181",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "38"
    },
    {
      "id": "stock_taiwan-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "819543",
      "fourDigits": "9543",
      "threeDigitsTop": "543",
      "twoDigitsTop": "43",
      "twoDigitsBottom": "92"
    },
    {
      "id": "stock_taiwan-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "012235",
      "fourDigits": "2235",
      "threeDigitsTop": "235",
      "twoDigitsTop": "35",
      "twoDigitsBottom": "46"
    },
    {
      "id": "stock_taiwan-2026-11-23",
      "drawDate": "2026-11-23",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "681189",
      "fourDigits": "1189",
      "threeDigitsTop": "189",
      "twoDigitsTop": "89",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_taiwan-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "603329",
      "fourDigits": "3329",
      "threeDigitsTop": "329",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_taiwan-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "842689",
      "fourDigits": "2689",
      "threeDigitsTop": "689",
      "twoDigitsTop": "89",
      "twoDigitsBottom": "02"
    },
    {
      "id": "stock_taiwan-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "019491",
      "fourDigits": "9491",
      "threeDigitsTop": "491",
      "twoDigitsTop": "91",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_taiwan-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "009211",
      "fourDigits": "9211",
      "threeDigitsTop": "211",
      "twoDigitsTop": "11",
      "twoDigitsBottom": "97"
    },
    {
      "id": "stock_taiwan-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "104008",
      "fourDigits": "4008",
      "threeDigitsTop": "008",
      "twoDigitsTop": "08",
      "twoDigitsBottom": "04"
    },
    {
      "id": "stock_taiwan-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "367512",
      "fourDigits": "7512",
      "threeDigitsTop": "512",
      "twoDigitsTop": "12",
      "twoDigitsBottom": "25"
    },
    {
      "id": "stock_taiwan-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "309187",
      "fourDigits": "9187",
      "threeDigitsTop": "187",
      "twoDigitsTop": "87",
      "twoDigitsBottom": "28"
    },
    {
      "id": "stock_taiwan-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "425715",
      "fourDigits": "5715",
      "threeDigitsTop": "715",
      "twoDigitsTop": "15",
      "twoDigitsBottom": "23"
    },
    {
      "id": "stock_taiwan-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "271192",
      "fourDigits": "1192",
      "threeDigitsTop": "192",
      "twoDigitsTop": "92",
      "twoDigitsBottom": "22"
    },
    {
      "id": "stock_taiwan-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "166170",
      "fourDigits": "6170",
      "threeDigitsTop": "170",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "06"
    },
    {
      "id": "stock_taiwan-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "970164",
      "fourDigits": "0164",
      "threeDigitsTop": "164",
      "twoDigitsTop": "64",
      "twoDigitsBottom": "08"
    },
    {
      "id": "stock_taiwan-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "157472",
      "fourDigits": "7472",
      "threeDigitsTop": "472",
      "twoDigitsTop": "72",
      "twoDigitsBottom": "19"
    },
    {
      "id": "stock_taiwan-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "294891",
      "fourDigits": "4891",
      "threeDigitsTop": "891",
      "twoDigitsTop": "91",
      "twoDigitsBottom": "63"
    },
    {
      "id": "stock_taiwan-2026-11-03",
      "drawDate": "2026-11-03",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 3 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "330754",
      "fourDigits": "0754",
      "threeDigitsTop": "754",
      "twoDigitsTop": "54",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_taiwan-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "492014",
      "fourDigits": "2014",
      "threeDigitsTop": "014",
      "twoDigitsTop": "14",
      "twoDigitsBottom": "69"
    },
    {
      "id": "stock_taiwan-2026-10-30",
      "drawDate": "2026-10-30",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "521183",
      "fourDigits": "1183",
      "threeDigitsTop": "183",
      "twoDigitsTop": "83",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_taiwan-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "636833",
      "fourDigits": "6833",
      "threeDigitsTop": "833",
      "twoDigitsTop": "33",
      "twoDigitsBottom": "25"
    },
    {
      "id": "stock_taiwan-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "703558",
      "fourDigits": "3558",
      "threeDigitsTop": "558",
      "twoDigitsTop": "58",
      "twoDigitsBottom": "35"
    },
    {
      "id": "stock_taiwan-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "609623",
      "fourDigits": "9623",
      "threeDigitsTop": "623",
      "twoDigitsTop": "23",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_taiwan-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "604143",
      "fourDigits": "4143",
      "threeDigitsTop": "143",
      "twoDigitsTop": "43",
      "twoDigitsBottom": "34"
    },
    {
      "id": "stock_taiwan-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "688777",
      "fourDigits": "8777",
      "threeDigitsTop": "777",
      "twoDigitsTop": "77",
      "twoDigitsBottom": "84"
    },
    {
      "id": "stock_taiwan-2026-10-20",
      "drawDate": "2026-10-20",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 20 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "629293",
      "fourDigits": "9293",
      "threeDigitsTop": "293",
      "twoDigitsTop": "93",
      "twoDigitsBottom": "15"
    },
    {
      "id": "stock_taiwan-2026-10-19",
      "drawDate": "2026-10-19",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 19 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "682208",
      "fourDigits": "2208",
      "threeDigitsTop": "208",
      "twoDigitsTop": "08",
      "twoDigitsBottom": "18"
    },
    {
      "id": "stock_taiwan-2026-10-16",
      "drawDate": "2026-10-16",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 16 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "711126",
      "fourDigits": "1126",
      "threeDigitsTop": "126",
      "twoDigitsTop": "26",
      "twoDigitsBottom": "39"
    },
    {
      "id": "stock_taiwan-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "696987",
      "fourDigits": "6987",
      "threeDigitsTop": "987",
      "twoDigitsTop": "87",
      "twoDigitsBottom": "96"
    },
    {
      "id": "stock_taiwan-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "862583",
      "fourDigits": "2583",
      "threeDigitsTop": "583",
      "twoDigitsTop": "83",
      "twoDigitsBottom": "52"
    },
    {
      "id": "stock_taiwan-2026-10-13",
      "drawDate": "2026-10-13",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 13 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "834131",
      "fourDigits": "4131",
      "threeDigitsTop": "131",
      "twoDigitsTop": "31",
      "twoDigitsBottom": "65"
    },
    {
      "id": "stock_taiwan-2026-10-12",
      "drawDate": "2026-10-12",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 12 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "930196",
      "fourDigits": "0196",
      "threeDigitsTop": "196",
      "twoDigitsTop": "96",
      "twoDigitsBottom": "48"
    },
    {
      "id": "stock_taiwan-2026-10-08",
      "drawDate": "2026-10-08",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 8 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "931344",
      "fourDigits": "1344",
      "threeDigitsTop": "344",
      "twoDigitsTop": "44",
      "twoDigitsBottom": "93"
    },
    {
      "id": "stock_taiwan-2026-10-07",
      "drawDate": "2026-10-07",
      "drawDateThai": "\u0E1E\u0E38\u0E18 7 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "980637",
      "fourDigits": "0637",
      "threeDigitsTop": "637",
      "twoDigitsTop": "37",
      "twoDigitsBottom": "18"
    },
    {
      "id": "stock_taiwan-2026-10-06",
      "drawDate": "2026-10-06",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 6 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "982255",
      "fourDigits": "2255",
      "threeDigitsTop": "255",
      "twoDigitsTop": "55",
      "twoDigitsBottom": "51"
    },
    {
      "id": "stock_taiwan-2026-10-05",
      "drawDate": "2026-10-05",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 5 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "971204",
      "fourDigits": "1204",
      "threeDigitsTop": "204",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "30"
    },
    {
      "id": "stock_taiwan-2026-10-02",
      "drawDate": "2026-10-02",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 2 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "847574",
      "fourDigits": "7574",
      "threeDigitsTop": "574",
      "twoDigitsTop": "74",
      "twoDigitsBottom": "25"
    },
    {
      "id": "stock_taiwan-2026-10-01",
      "drawDate": "2026-10-01",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 1 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "835349",
      "fourDigits": "5349",
      "threeDigitsTop": "349",
      "twoDigitsTop": "49",
      "twoDigitsBottom": "36"
    },
    {
      "id": "stock_taiwan-2026-09-30",
      "drawDate": "2026-09-30",
      "drawDateThai": "\u0E1E\u0E38\u0E18 30 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "794013",
      "fourDigits": "4013",
      "threeDigitsTop": "013",
      "twoDigitsTop": "13",
      "twoDigitsBottom": "17"
    },
    {
      "id": "stock_taiwan-2026-09-29",
      "drawDate": "2026-09-29",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 29 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "763196",
      "fourDigits": "3196",
      "threeDigitsTop": "196",
      "twoDigitsTop": "96",
      "twoDigitsBottom": "64"
    }
  ],
  "stock_nikkei_a": [
    {
      "id": "stock_nikkei_a-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "061539",
      "fourDigits": "1539",
      "threeDigitsTop": "539",
      "twoDigitsTop": "39",
      "twoDigitsBottom": "76"
    },
    {
      "id": "stock_nikkei_a-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "019663",
      "fourDigits": "9663",
      "threeDigitsTop": "663",
      "twoDigitsTop": "63",
      "twoDigitsBottom": "97"
    },
    {
      "id": "stock_nikkei_a-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "101360",
      "fourDigits": "1360",
      "threeDigitsTop": "360",
      "twoDigitsTop": "60",
      "twoDigitsBottom": "16"
    },
    {
      "id": "stock_nikkei_a-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "143876",
      "fourDigits": "3876",
      "threeDigitsTop": "876",
      "twoDigitsTop": "76",
      "twoDigitsBottom": "41"
    },
    {
      "id": "stock_nikkei_a-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "048235",
      "fourDigits": "8235",
      "threeDigitsTop": "235",
      "twoDigitsTop": "35",
      "twoDigitsBottom": "39"
    },
    {
      "id": "stock_nikkei_a-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "976596",
      "fourDigits": "6596",
      "threeDigitsTop": "596",
      "twoDigitsTop": "96",
      "twoDigitsBottom": "85"
    },
    {
      "id": "stock_nikkei_a-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "803311",
      "fourDigits": "3311",
      "threeDigitsTop": "311",
      "twoDigitsTop": "11",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_nikkei_a-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "819821",
      "fourDigits": "9821",
      "threeDigitsTop": "821",
      "twoDigitsTop": "21",
      "twoDigitsBottom": "35"
    },
    {
      "id": "stock_nikkei_a-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "868356",
      "fourDigits": "8356",
      "threeDigitsTop": "356",
      "twoDigitsTop": "56",
      "twoDigitsBottom": "95"
    },
    {
      "id": "stock_nikkei_a-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "756461",
      "fourDigits": "6461",
      "threeDigitsTop": "461",
      "twoDigitsTop": "61",
      "twoDigitsBottom": "43"
    },
    {
      "id": "stock_nikkei_a-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "981404",
      "fourDigits": "1404",
      "threeDigitsTop": "404",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "05"
    },
    {
      "id": "stock_nikkei_a-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "935499",
      "fourDigits": "5499",
      "threeDigitsTop": "499",
      "twoDigitsTop": "99",
      "twoDigitsBottom": "34"
    },
    {
      "id": "stock_nikkei_a-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "001233",
      "fourDigits": "1233",
      "threeDigitsTop": "233",
      "twoDigitsTop": "33",
      "twoDigitsBottom": "97"
    },
    {
      "id": "stock_nikkei_a-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "962336",
      "fourDigits": "2336",
      "threeDigitsTop": "336",
      "twoDigitsTop": "36",
      "twoDigitsBottom": "37"
    },
    {
      "id": "stock_nikkei_a-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "994473",
      "fourDigits": "4473",
      "threeDigitsTop": "473",
      "twoDigitsTop": "73",
      "twoDigitsBottom": "17"
    },
    {
      "id": "stock_nikkei_a-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "160990",
      "fourDigits": "0990",
      "threeDigitsTop": "990",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "17"
    },
    {
      "id": "stock_nikkei_a-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "063273",
      "fourDigits": "3273",
      "threeDigitsTop": "273",
      "twoDigitsTop": "73",
      "twoDigitsBottom": "88"
    },
    {
      "id": "stock_nikkei_a-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "035585",
      "fourDigits": "5585",
      "threeDigitsTop": "585",
      "twoDigitsTop": "85",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_nikkei_a-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "007075",
      "fourDigits": "7075",
      "threeDigitsTop": "075",
      "twoDigitsTop": "75",
      "twoDigitsBottom": "64"
    },
    {
      "id": "stock_nikkei_a-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "871111",
      "fourDigits": "1111",
      "threeDigitsTop": "111",
      "twoDigitsTop": "11",
      "twoDigitsBottom": "95"
    },
    {
      "id": "stock_nikkei_a-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "749916",
      "fourDigits": "9916",
      "threeDigitsTop": "916",
      "twoDigitsTop": "16",
      "twoDigitsBottom": "54"
    },
    {
      "id": "stock_nikkei_a-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "701162",
      "fourDigits": "1162",
      "threeDigitsTop": "162",
      "twoDigitsTop": "62",
      "twoDigitsBottom": "01"
    },
    {
      "id": "stock_nikkei_a-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "864463",
      "fourDigits": "4463",
      "threeDigitsTop": "463",
      "twoDigitsTop": "63",
      "twoDigitsBottom": "98"
    },
    {
      "id": "stock_nikkei_a-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "643665",
      "fourDigits": "3665",
      "threeDigitsTop": "665",
      "twoDigitsTop": "65",
      "twoDigitsBottom": "56"
    },
    {
      "id": "stock_nikkei_a-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "944421",
      "fourDigits": "4421",
      "threeDigitsTop": "421",
      "twoDigitsTop": "21",
      "twoDigitsBottom": "93"
    },
    {
      "id": "stock_nikkei_a-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "902428",
      "fourDigits": "2428",
      "threeDigitsTop": "428",
      "twoDigitsTop": "28",
      "twoDigitsBottom": "85"
    },
    {
      "id": "stock_nikkei_a-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "886043",
      "fourDigits": "6043",
      "threeDigitsTop": "043",
      "twoDigitsTop": "43",
      "twoDigitsBottom": "59"
    },
    {
      "id": "stock_nikkei_a-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "966202",
      "fourDigits": "6202",
      "threeDigitsTop": "202",
      "twoDigitsTop": "02",
      "twoDigitsBottom": "33"
    },
    {
      "id": "stock_nikkei_a-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "114235",
      "fourDigits": "4235",
      "threeDigitsTop": "235",
      "twoDigitsTop": "35",
      "twoDigitsBottom": "99"
    },
    {
      "id": "stock_nikkei_a-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "081936",
      "fourDigits": "1936",
      "threeDigitsTop": "936",
      "twoDigitsTop": "36",
      "twoDigitsBottom": "23"
    },
    {
      "id": "stock_nikkei_a-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "124859",
      "fourDigits": "4859",
      "threeDigitsTop": "859",
      "twoDigitsTop": "59",
      "twoDigitsBottom": "01"
    },
    {
      "id": "stock_nikkei_a-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "045958",
      "fourDigits": "5958",
      "threeDigitsTop": "958",
      "twoDigitsTop": "58",
      "twoDigitsBottom": "08"
    },
    {
      "id": "stock_nikkei_a-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "877550",
      "fourDigits": "7550",
      "threeDigitsTop": "550",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "73"
    },
    {
      "id": "stock_nikkei_a-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "743477",
      "fourDigits": "3477",
      "threeDigitsTop": "477",
      "twoDigitsTop": "77",
      "twoDigitsBottom": "13"
    },
    {
      "id": "stock_nikkei_a-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "107790",
      "fourDigits": "7790",
      "threeDigitsTop": "790",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "73"
    },
    {
      "id": "stock_nikkei_a-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "218863",
      "fourDigits": "8863",
      "threeDigitsTop": "863",
      "twoDigitsTop": "63",
      "twoDigitsBottom": "23"
    },
    {
      "id": "stock_nikkei_a-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "308186",
      "fourDigits": "8186",
      "threeDigitsTop": "186",
      "twoDigitsTop": "86",
      "twoDigitsBottom": "25"
    },
    {
      "id": "stock_nikkei_a-2026-10-30",
      "drawDate": "2026-10-30",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "329011",
      "fourDigits": "9011",
      "threeDigitsTop": "011",
      "twoDigitsTop": "11",
      "twoDigitsBottom": "36"
    },
    {
      "id": "stock_nikkei_a-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "465947",
      "fourDigits": "5947",
      "threeDigitsTop": "947",
      "twoDigitsTop": "47",
      "twoDigitsBottom": "28"
    },
    {
      "id": "stock_nikkei_a-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "395419",
      "fourDigits": "5419",
      "threeDigitsTop": "419",
      "twoDigitsTop": "19",
      "twoDigitsBottom": "82"
    },
    {
      "id": "stock_nikkei_a-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "326837",
      "fourDigits": "6837",
      "threeDigitsTop": "837",
      "twoDigitsTop": "37",
      "twoDigitsBottom": "72"
    },
    {
      "id": "stock_nikkei_a-2026-10-26",
      "drawDate": "2026-10-26",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "218965",
      "fourDigits": "8965",
      "threeDigitsTop": "965",
      "twoDigitsTop": "65",
      "twoDigitsBottom": "51"
    },
    {
      "id": "stock_nikkei_a-2026-10-23",
      "drawDate": "2026-10-23",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 23 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "269316",
      "fourDigits": "9316",
      "threeDigitsTop": "316",
      "twoDigitsTop": "16",
      "twoDigitsBottom": "68"
    },
    {
      "id": "stock_nikkei_a-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "290784",
      "fourDigits": "0784",
      "threeDigitsTop": "784",
      "twoDigitsTop": "84",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_nikkei_a-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "462124",
      "fourDigits": "2124",
      "threeDigitsTop": "124",
      "twoDigitsTop": "24",
      "twoDigitsBottom": "82"
    },
    {
      "id": "stock_nikkei_a-2026-10-20",
      "drawDate": "2026-10-20",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 20 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "407542",
      "fourDigits": "7542",
      "threeDigitsTop": "542",
      "twoDigitsTop": "42",
      "twoDigitsBottom": "28"
    },
    {
      "id": "stock_nikkei_a-2026-10-19",
      "drawDate": "2026-10-19",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 19 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "491670",
      "fourDigits": "1670",
      "threeDigitsTop": "670",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "59"
    },
    {
      "id": "stock_nikkei_a-2026-10-16",
      "drawDate": "2026-10-16",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 16 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "532429",
      "fourDigits": "2429",
      "threeDigitsTop": "429",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "34"
    },
    {
      "id": "stock_nikkei_a-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "442595",
      "fourDigits": "2595",
      "threeDigitsTop": "595",
      "twoDigitsTop": "95",
      "twoDigitsBottom": "34"
    },
    {
      "id": "stock_nikkei_a-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "774429",
      "fourDigits": "4429",
      "threeDigitsTop": "429",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "23"
    },
    {
      "id": "stock_nikkei_a-2026-10-13",
      "drawDate": "2026-10-13",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 13 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "777752",
      "fourDigits": "7752",
      "threeDigitsTop": "752",
      "twoDigitsTop": "52",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_nikkei_a-2026-10-09",
      "drawDate": "2026-10-09",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 9 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "903092",
      "fourDigits": "3092",
      "threeDigitsTop": "092",
      "twoDigitsTop": "92",
      "twoDigitsBottom": "19"
    },
    {
      "id": "stock_nikkei_a-2026-10-08",
      "drawDate": "2026-10-08",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 8 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "904211",
      "fourDigits": "4211",
      "threeDigitsTop": "211",
      "twoDigitsTop": "11",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_nikkei_a-2026-10-07",
      "drawDate": "2026-10-07",
      "drawDateThai": "\u0E1E\u0E38\u0E18 7 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "003571",
      "fourDigits": "3571",
      "threeDigitsTop": "571",
      "twoDigitsTop": "71",
      "twoDigitsBottom": "27"
    },
    {
      "id": "stock_nikkei_a-2026-10-06",
      "drawDate": "2026-10-06",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 6 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "068398",
      "fourDigits": "8398",
      "threeDigitsTop": "398",
      "twoDigitsTop": "98",
      "twoDigitsBottom": "12"
    },
    {
      "id": "stock_nikkei_a-2026-10-05",
      "drawDate": "2026-10-05",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 5 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "994686",
      "fourDigits": "4686",
      "threeDigitsTop": "686",
      "twoDigitsTop": "86",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_nikkei_a-2026-10-02",
      "drawDate": "2026-10-02",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 2 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "830946",
      "fourDigits": "0946",
      "threeDigitsTop": "946",
      "twoDigitsTop": "46",
      "twoDigitsBottom": "26"
    },
    {
      "id": "stock_nikkei_a-2026-10-01",
      "drawDate": "2026-10-01",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 1 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "895672",
      "fourDigits": "5672",
      "threeDigitsTop": "672",
      "twoDigitsTop": "72",
      "twoDigitsBottom": "00"
    },
    {
      "id": "stock_nikkei_a-2026-09-30",
      "drawDate": "2026-09-30",
      "drawDateThai": "\u0E1E\u0E38\u0E18 30 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "675372",
      "fourDigits": "5372",
      "threeDigitsTop": "372",
      "twoDigitsTop": "72",
      "twoDigitsBottom": "45"
    },
    {
      "id": "stock_nikkei_a-2026-09-29",
      "drawDate": "2026-09-29",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 29 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "548127",
      "fourDigits": "8127",
      "threeDigitsTop": "127",
      "twoDigitsTop": "27",
      "twoDigitsBottom": "35"
    }
  ],
  "stock_korea": [
    {
      "id": "stock_korea-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "524643",
      "fourDigits": "4643",
      "threeDigitsTop": "643",
      "twoDigitsTop": "43",
      "twoDigitsBottom": "99"
    },
    {
      "id": "stock_korea-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "522344",
      "fourDigits": "2344",
      "threeDigitsTop": "344",
      "twoDigitsTop": "44",
      "twoDigitsBottom": "03"
    },
    {
      "id": "stock_korea-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "517341",
      "fourDigits": "7341",
      "threeDigitsTop": "341",
      "twoDigitsTop": "41",
      "twoDigitsBottom": "93"
    },
    {
      "id": "stock_korea-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "529034",
      "fourDigits": "9034",
      "threeDigitsTop": "034",
      "twoDigitsTop": "34",
      "twoDigitsBottom": "86"
    },
    {
      "id": "stock_korea-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "515048",
      "fourDigits": "5048",
      "threeDigitsTop": "048",
      "twoDigitsTop": "48",
      "twoDigitsBottom": "18"
    },
    {
      "id": "stock_korea-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "515366",
      "fourDigits": "5366",
      "threeDigitsTop": "366",
      "twoDigitsTop": "66",
      "twoDigitsBottom": "97"
    },
    {
      "id": "stock_korea-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "503969",
      "fourDigits": "3969",
      "threeDigitsTop": "969",
      "twoDigitsTop": "69",
      "twoDigitsBottom": "65"
    },
    {
      "id": "stock_korea-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "501004",
      "fourDigits": "1004",
      "threeDigitsTop": "004",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_korea-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "513124",
      "fourDigits": "3124",
      "threeDigitsTop": "124",
      "twoDigitsTop": "24",
      "twoDigitsBottom": "92"
    },
    {
      "id": "stock_korea-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "506432",
      "fourDigits": "6432",
      "threeDigitsTop": "432",
      "twoDigitsTop": "32",
      "twoDigitsBottom": "77"
    },
    {
      "id": "stock_korea-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "535109",
      "fourDigits": "5109",
      "threeDigitsTop": "109",
      "twoDigitsTop": "09",
      "twoDigitsBottom": "21"
    },
    {
      "id": "stock_korea-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "526088",
      "fourDigits": "6088",
      "threeDigitsTop": "088",
      "twoDigitsTop": "88",
      "twoDigitsBottom": "53"
    },
    {
      "id": "stock_korea-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "532841",
      "fourDigits": "2841",
      "threeDigitsTop": "841",
      "twoDigitsTop": "41",
      "twoDigitsBottom": "47"
    },
    {
      "id": "stock_korea-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "522394",
      "fourDigits": "2394",
      "threeDigitsTop": "394",
      "twoDigitsTop": "94",
      "twoDigitsBottom": "61"
    },
    {
      "id": "stock_korea-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "524155",
      "fourDigits": "4155",
      "threeDigitsTop": "155",
      "twoDigitsTop": "55",
      "twoDigitsBottom": "72"
    },
    {
      "id": "stock_korea-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "551827",
      "fourDigits": "1827",
      "threeDigitsTop": "827",
      "twoDigitsTop": "27",
      "twoDigitsBottom": "41"
    },
    {
      "id": "stock_korea-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "534886",
      "fourDigits": "4886",
      "threeDigitsTop": "886",
      "twoDigitsTop": "86",
      "twoDigitsBottom": "28"
    },
    {
      "id": "stock_korea-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "528458",
      "fourDigits": "8458",
      "threeDigitsTop": "458",
      "twoDigitsTop": "58",
      "twoDigitsBottom": "41"
    },
    {
      "id": "stock_korea-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "522117",
      "fourDigits": "2117",
      "threeDigitsTop": "117",
      "twoDigitsTop": "17",
      "twoDigitsBottom": "49"
    },
    {
      "id": "stock_korea-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "491568",
      "fourDigits": "1568",
      "threeDigitsTop": "568",
      "twoDigitsTop": "68",
      "twoDigitsBottom": "47"
    },
    {
      "id": "stock_korea-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "471121",
      "fourDigits": "1121",
      "threeDigitsTop": "121",
      "twoDigitsTop": "21",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_korea-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "469751",
      "fourDigits": "9751",
      "threeDigitsTop": "751",
      "twoDigitsTop": "51",
      "twoDigitsBottom": "52"
    },
    {
      "id": "stock_korea-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "500603",
      "fourDigits": "0603",
      "threeDigitsTop": "603",
      "twoDigitsTop": "03",
      "twoDigitsBottom": "49"
    },
    {
      "id": "stock_korea-2026-11-23",
      "drawDate": "2026-11-23",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "470854",
      "fourDigits": "0854",
      "threeDigitsTop": "854",
      "twoDigitsTop": "54",
      "twoDigitsBottom": "42"
    },
    {
      "id": "stock_korea-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "486996",
      "fourDigits": "6996",
      "threeDigitsTop": "996",
      "twoDigitsTop": "96",
      "twoDigitsBottom": "93"
    },
    {
      "id": "stock_korea-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "513789",
      "fourDigits": "3789",
      "threeDigitsTop": "789",
      "twoDigitsTop": "89",
      "twoDigitsBottom": "45"
    },
    {
      "id": "stock_korea-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "506744",
      "fourDigits": "6744",
      "threeDigitsTop": "744",
      "twoDigitsTop": "44",
      "twoDigitsBottom": "96"
    },
    {
      "id": "stock_korea-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "496848",
      "fourDigits": "6848",
      "threeDigitsTop": "848",
      "twoDigitsTop": "48",
      "twoDigitsBottom": "02"
    },
    {
      "id": "stock_korea-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "510050",
      "fourDigits": "0050",
      "threeDigitsTop": "050",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "03"
    },
    {
      "id": "stock_korea-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "529053",
      "fourDigits": "9053",
      "threeDigitsTop": "053",
      "twoDigitsTop": "53",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_korea-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "534273",
      "fourDigits": "4273",
      "threeDigitsTop": "273",
      "twoDigitsTop": "73",
      "twoDigitsBottom": "63"
    },
    {
      "id": "stock_korea-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "537536",
      "fourDigits": "7536",
      "threeDigitsTop": "536",
      "twoDigitsTop": "36",
      "twoDigitsBottom": "23"
    },
    {
      "id": "stock_korea-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "523913",
      "fourDigits": "3913",
      "threeDigitsTop": "913",
      "twoDigitsTop": "13",
      "twoDigitsBottom": "28"
    },
    {
      "id": "stock_korea-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "501885",
      "fourDigits": "1885",
      "threeDigitsTop": "885",
      "twoDigitsTop": "85",
      "twoDigitsBottom": "84"
    },
    {
      "id": "stock_korea-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "505969",
      "fourDigits": "5969",
      "threeDigitsTop": "969",
      "twoDigitsTop": "69",
      "twoDigitsBottom": "11"
    },
    {
      "id": "stock_korea-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "538380",
      "fourDigits": "8380",
      "threeDigitsTop": "380",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "00"
    },
    {
      "id": "stock_korea-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "568380",
      "fourDigits": "8380",
      "threeDigitsTop": "380",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "01"
    },
    {
      "id": "stock_korea-2026-11-03",
      "drawDate": "2026-11-03",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 3 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "564879",
      "fourDigits": "4879",
      "threeDigitsTop": "879",
      "twoDigitsTop": "79",
      "twoDigitsBottom": "29"
    },
    {
      "id": "stock_korea-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "585908",
      "fourDigits": "5908",
      "threeDigitsTop": "908",
      "twoDigitsTop": "08",
      "twoDigitsBottom": "34"
    },
    {
      "id": "stock_korea-2026-10-30",
      "drawDate": "2026-10-30",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "573074",
      "fourDigits": "3074",
      "threeDigitsTop": "074",
      "twoDigitsTop": "74",
      "twoDigitsBottom": "92"
    },
    {
      "id": "stock_korea-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "593766",
      "fourDigits": "3766",
      "threeDigitsTop": "766",
      "twoDigitsTop": "66",
      "twoDigitsBottom": "78"
    },
    {
      "id": "stock_korea-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "601244",
      "fourDigits": "1244",
      "threeDigitsTop": "244",
      "twoDigitsTop": "44",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_korea-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "563834",
      "fourDigits": "3834",
      "threeDigitsTop": "834",
      "twoDigitsTop": "34",
      "twoDigitsBottom": "87"
    },
    {
      "id": "stock_korea-2026-10-26",
      "drawDate": "2026-10-26",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "546947",
      "fourDigits": "6947",
      "threeDigitsTop": "947",
      "twoDigitsTop": "47",
      "twoDigitsBottom": "83"
    },
    {
      "id": "stock_korea-2026-10-23",
      "drawDate": "2026-10-23",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 23 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "555030",
      "fourDigits": "5030",
      "threeDigitsTop": "030",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "53"
    },
    {
      "id": "stock_korea-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "553377",
      "fourDigits": "3377",
      "threeDigitsTop": "377",
      "twoDigitsTop": "77",
      "twoDigitsBottom": "89"
    },
    {
      "id": "stock_korea-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "573566",
      "fourDigits": "3566",
      "threeDigitsTop": "566",
      "twoDigitsTop": "66",
      "twoDigitsBottom": "92"
    },
    {
      "id": "stock_korea-2026-10-20",
      "drawDate": "2026-10-20",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 20 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "555274",
      "fourDigits": "5274",
      "threeDigitsTop": "274",
      "twoDigitsTop": "74",
      "twoDigitsBottom": "27"
    },
    {
      "id": "stock_korea-2026-10-19",
      "drawDate": "2026-10-19",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 19 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "576801",
      "fourDigits": "6801",
      "threeDigitsTop": "801",
      "twoDigitsTop": "01",
      "twoDigitsBottom": "96"
    },
    {
      "id": "stock_korea-2026-10-16",
      "drawDate": "2026-10-16",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 16 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "566805",
      "fourDigits": "6805",
      "threeDigitsTop": "805",
      "twoDigitsTop": "05",
      "twoDigitsBottom": "83"
    },
    {
      "id": "stock_korea-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "555422",
      "fourDigits": "5422",
      "threeDigitsTop": "422",
      "twoDigitsTop": "22",
      "twoDigitsBottom": "59"
    },
    {
      "id": "stock_korea-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "600881",
      "fourDigits": "0881",
      "threeDigitsTop": "881",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "54"
    },
    {
      "id": "stock_korea-2026-10-13",
      "drawDate": "2026-10-13",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 13 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "603535",
      "fourDigits": "3535",
      "threeDigitsTop": "535",
      "twoDigitsTop": "35",
      "twoDigitsBottom": "89"
    },
    {
      "id": "stock_korea-2026-10-12",
      "drawDate": "2026-10-12",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 12 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "638424",
      "fourDigits": "8424",
      "threeDigitsTop": "424",
      "twoDigitsTop": "24",
      "twoDigitsBottom": "69"
    },
    {
      "id": "stock_korea-2026-10-08",
      "drawDate": "2026-10-08",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 8 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "662593",
      "fourDigits": "2593",
      "threeDigitsTop": "593",
      "twoDigitsTop": "93",
      "twoDigitsBottom": "97"
    },
    {
      "id": "stock_korea-2026-10-07",
      "drawDate": "2026-10-07",
      "drawDateThai": "\u0E1E\u0E38\u0E18 7 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "680390",
      "fourDigits": "0390",
      "threeDigitsTop": "390",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "49"
    },
    {
      "id": "stock_korea-2026-10-06",
      "drawDate": "2026-10-06",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 6 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "694139",
      "fourDigits": "4139",
      "threeDigitsTop": "139",
      "twoDigitsTop": "39",
      "twoDigitsBottom": "35"
    },
    {
      "id": "stock_korea-2026-10-02",
      "drawDate": "2026-10-02",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 2 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "700374",
      "fourDigits": "0374",
      "threeDigitsTop": "374",
      "twoDigitsTop": "74",
      "twoDigitsBottom": "39"
    },
    {
      "id": "stock_korea-2026-10-01",
      "drawDate": "2026-10-01",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 1 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "697135",
      "fourDigits": "7135",
      "threeDigitsTop": "135",
      "twoDigitsTop": "35",
      "twoDigitsBottom": "31"
    },
    {
      "id": "stock_korea-2026-09-30",
      "drawDate": "2026-09-30",
      "drawDateThai": "\u0E1E\u0E38\u0E18 30 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "683804",
      "fourDigits": "3804",
      "threeDigitsTop": "804",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "77"
    }
  ],
  "stock_china_a": [
    {
      "id": "stock_china_a-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "047806",
      "fourDigits": "7806",
      "threeDigitsTop": "806",
      "twoDigitsTop": "06",
      "twoDigitsBottom": "77"
    },
    {
      "id": "stock_china_a-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "043729",
      "fourDigits": "3729",
      "threeDigitsTop": "729",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "08"
    },
    {
      "id": "stock_china_a-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "062137",
      "fourDigits": "2137",
      "threeDigitsTop": "137",
      "twoDigitsTop": "37",
      "twoDigitsBottom": "66"
    },
    {
      "id": "stock_china_a-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "083303",
      "fourDigits": "3303",
      "threeDigitsTop": "303",
      "twoDigitsTop": "03",
      "twoDigitsBottom": "48"
    },
    {
      "id": "stock_china_a-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "072255",
      "fourDigits": "2255",
      "threeDigitsTop": "255",
      "twoDigitsTop": "55",
      "twoDigitsBottom": "68"
    },
    {
      "id": "stock_china_a-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "081323",
      "fourDigits": "1323",
      "threeDigitsTop": "323",
      "twoDigitsTop": "23",
      "twoDigitsBottom": "04"
    },
    {
      "id": "stock_china_a-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "080619",
      "fourDigits": "0619",
      "threeDigitsTop": "619",
      "twoDigitsTop": "19",
      "twoDigitsBottom": "32"
    },
    {
      "id": "stock_china_a-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "077187",
      "fourDigits": "7187",
      "threeDigitsTop": "187",
      "twoDigitsTop": "87",
      "twoDigitsBottom": "99"
    },
    {
      "id": "stock_china_a-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "074888",
      "fourDigits": "4888",
      "threeDigitsTop": "888",
      "twoDigitsTop": "88",
      "twoDigitsBottom": "52"
    },
    {
      "id": "stock_china_a-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "068436",
      "fourDigits": "8436",
      "threeDigitsTop": "436",
      "twoDigitsTop": "36",
      "twoDigitsBottom": "74"
    },
    {
      "id": "stock_china_a-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "079510",
      "fourDigits": "9510",
      "threeDigitsTop": "510",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "65"
    },
    {
      "id": "stock_china_a-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "066745",
      "fourDigits": "6745",
      "threeDigitsTop": "745",
      "twoDigitsTop": "45",
      "twoDigitsBottom": "73"
    },
    {
      "id": "stock_china_a-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "076818",
      "fourDigits": "6818",
      "threeDigitsTop": "818",
      "twoDigitsTop": "18",
      "twoDigitsBottom": "94"
    },
    {
      "id": "stock_china_a-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "059924",
      "fourDigits": "9924",
      "threeDigitsTop": "924",
      "twoDigitsTop": "24",
      "twoDigitsBottom": "82"
    },
    {
      "id": "stock_china_a-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "070106",
      "fourDigits": "0106",
      "threeDigitsTop": "106",
      "twoDigitsTop": "06",
      "twoDigitsBottom": "14"
    },
    {
      "id": "stock_china_a-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "103520",
      "fourDigits": "3520",
      "threeDigitsTop": "520",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "23"
    },
    {
      "id": "stock_china_a-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "106243",
      "fourDigits": "6243",
      "threeDigitsTop": "243",
      "twoDigitsTop": "43",
      "twoDigitsBottom": "97"
    },
    {
      "id": "stock_china_a-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "100146",
      "fourDigits": "0146",
      "threeDigitsTop": "146",
      "twoDigitsTop": "46",
      "twoDigitsBottom": "28"
    },
    {
      "id": "stock_china_a-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "115374",
      "fourDigits": "5374",
      "threeDigitsTop": "374",
      "twoDigitsTop": "74",
      "twoDigitsBottom": "72"
    },
    {
      "id": "stock_china_a-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "081402",
      "fourDigits": "1402",
      "threeDigitsTop": "402",
      "twoDigitsTop": "02",
      "twoDigitsBottom": "98"
    },
    {
      "id": "stock_china_a-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "008404",
      "fourDigits": "8404",
      "threeDigitsTop": "404",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "32"
    },
    {
      "id": "stock_china_a-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "008636",
      "fourDigits": "8636",
      "threeDigitsTop": "636",
      "twoDigitsTop": "36",
      "twoDigitsBottom": "24"
    },
    {
      "id": "stock_china_a-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "042360",
      "fourDigits": "2360",
      "threeDigitsTop": "360",
      "twoDigitsTop": "60",
      "twoDigitsBottom": "77"
    },
    {
      "id": "stock_china_a-2026-11-23",
      "drawDate": "2026-11-23",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "045437",
      "fourDigits": "5437",
      "threeDigitsTop": "437",
      "twoDigitsTop": "37",
      "twoDigitsBottom": "98"
    },
    {
      "id": "stock_china_a-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "025639",
      "fourDigits": "5639",
      "threeDigitsTop": "639",
      "twoDigitsTop": "39",
      "twoDigitsBottom": "81"
    },
    {
      "id": "stock_china_a-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "058320",
      "fourDigits": "8320",
      "threeDigitsTop": "320",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "21"
    },
    {
      "id": "stock_china_a-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "065941",
      "fourDigits": "5941",
      "threeDigitsTop": "941",
      "twoDigitsTop": "41",
      "twoDigitsBottom": "89"
    },
    {
      "id": "stock_china_a-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "063852",
      "fourDigits": "3852",
      "threeDigitsTop": "852",
      "twoDigitsTop": "52",
      "twoDigitsBottom": "26"
    },
    {
      "id": "stock_china_a-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "069078",
      "fourDigits": "9078",
      "threeDigitsTop": "078",
      "twoDigitsTop": "78",
      "twoDigitsBottom": "01"
    },
    {
      "id": "stock_china_a-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "096879",
      "fourDigits": "6879",
      "threeDigitsTop": "879",
      "twoDigitsTop": "79",
      "twoDigitsBottom": "19"
    },
    {
      "id": "stock_china_a-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "119798",
      "fourDigits": "9798",
      "threeDigitsTop": "798",
      "twoDigitsTop": "98",
      "twoDigitsBottom": "76"
    },
    {
      "id": "stock_china_a-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "138974",
      "fourDigits": "8974",
      "threeDigitsTop": "974",
      "twoDigitsTop": "74",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_china_a-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "124154",
      "fourDigits": "4154",
      "threeDigitsTop": "154",
      "twoDigitsTop": "54",
      "twoDigitsBottom": "05"
    },
    {
      "id": "stock_china_a-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "114549",
      "fourDigits": "4549",
      "threeDigitsTop": "549",
      "twoDigitsTop": "49",
      "twoDigitsBottom": "29"
    },
    {
      "id": "stock_china_a-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "117578",
      "fourDigits": "7578",
      "threeDigitsTop": "578",
      "twoDigitsTop": "78",
      "twoDigitsBottom": "31"
    },
    {
      "id": "stock_china_a-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "147109",
      "fourDigits": "7109",
      "threeDigitsTop": "109",
      "twoDigitsTop": "09",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_china_a-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "133569",
      "fourDigits": "3569",
      "threeDigitsTop": "569",
      "twoDigitsTop": "69",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_china_a-2026-11-03",
      "drawDate": "2026-11-03",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 3 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "087699",
      "fourDigits": "7699",
      "threeDigitsTop": "699",
      "twoDigitsTop": "99",
      "twoDigitsBottom": "69"
    },
    {
      "id": "stock_china_a-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "101068",
      "fourDigits": "1068",
      "threeDigitsTop": "068",
      "twoDigitsTop": "68",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_china_a-2026-10-30",
      "drawDate": "2026-10-30",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "083378",
      "fourDigits": "3378",
      "threeDigitsTop": "378",
      "twoDigitsTop": "78",
      "twoDigitsBottom": "42"
    },
    {
      "id": "stock_china_a-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "113820",
      "fourDigits": "3820",
      "threeDigitsTop": "820",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "98"
    },
    {
      "id": "stock_china_a-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "147318",
      "fourDigits": "7318",
      "threeDigitsTop": "318",
      "twoDigitsTop": "18",
      "twoDigitsBottom": "45"
    },
    {
      "id": "stock_china_a-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "124573",
      "fourDigits": "4573",
      "threeDigitsTop": "573",
      "twoDigitsTop": "73",
      "twoDigitsBottom": "65"
    },
    {
      "id": "stock_china_a-2026-10-26",
      "drawDate": "2026-10-26",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "153438",
      "fourDigits": "3438",
      "threeDigitsTop": "438",
      "twoDigitsTop": "38",
      "twoDigitsBottom": "45"
    },
    {
      "id": "stock_china_a-2026-10-23",
      "drawDate": "2026-10-23",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 23 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "167383",
      "fourDigits": "7383",
      "threeDigitsTop": "383",
      "twoDigitsTop": "83",
      "twoDigitsBottom": "51"
    },
    {
      "id": "stock_china_a-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "135732",
      "fourDigits": "5732",
      "threeDigitsTop": "732",
      "twoDigitsTop": "32",
      "twoDigitsBottom": "03"
    },
    {
      "id": "stock_china_a-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "170435",
      "fourDigits": "0435",
      "threeDigitsTop": "435",
      "twoDigitsTop": "35",
      "twoDigitsBottom": "94"
    },
    {
      "id": "stock_china_a-2026-10-20",
      "drawDate": "2026-10-20",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 20 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "180129",
      "fourDigits": "0129",
      "threeDigitsTop": "129",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "13"
    },
    {
      "id": "stock_china_a-2026-10-19",
      "drawDate": "2026-10-19",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 19 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "181742",
      "fourDigits": "1742",
      "threeDigitsTop": "742",
      "twoDigitsTop": "42",
      "twoDigitsBottom": "96"
    },
    {
      "id": "stock_china_a-2026-10-16",
      "drawDate": "2026-10-16",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 16 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "180246",
      "fourDigits": "0246",
      "threeDigitsTop": "246",
      "twoDigitsTop": "46",
      "twoDigitsBottom": "33"
    },
    {
      "id": "stock_china_a-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "181679",
      "fourDigits": "1679",
      "threeDigitsTop": "679",
      "twoDigitsTop": "79",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_china_a-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "211059",
      "fourDigits": "1059",
      "threeDigitsTop": "059",
      "twoDigitsTop": "59",
      "twoDigitsBottom": "11"
    },
    {
      "id": "stock_china_a-2026-10-13",
      "drawDate": "2026-10-13",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 13 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "235370",
      "fourDigits": "5370",
      "threeDigitsTop": "370",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "17"
    },
    {
      "id": "stock_china_a-2026-10-12",
      "drawDate": "2026-10-12",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 12 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "238487",
      "fourDigits": "8487",
      "threeDigitsTop": "487",
      "twoDigitsTop": "87",
      "twoDigitsBottom": "99"
    },
    {
      "id": "stock_china_a-2026-10-09",
      "drawDate": "2026-10-09",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 9 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "264186",
      "fourDigits": "4186",
      "threeDigitsTop": "186",
      "twoDigitsTop": "86",
      "twoDigitsBottom": "96"
    },
    {
      "id": "stock_china_a-2026-10-08",
      "drawDate": "2026-10-08",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 8 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "262090",
      "fourDigits": "2090",
      "threeDigitsTop": "090",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "72"
    },
    {
      "id": "stock_china_a-2026-09-30",
      "drawDate": "2026-09-30",
      "drawDateThai": "\u0E1E\u0E38\u0E18 30 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "288762",
      "fourDigits": "8762",
      "threeDigitsTop": "762",
      "twoDigitsTop": "62",
      "twoDigitsBottom": "33"
    },
    {
      "id": "stock_china_a-2026-09-29",
      "drawDate": "2026-09-29",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 29 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "290195",
      "fourDigits": "0195",
      "threeDigitsTop": "195",
      "twoDigitsTop": "95",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_china_a-2026-09-28",
      "drawDate": "2026-09-28",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 28 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "285875",
      "fourDigits": "5875",
      "threeDigitsTop": "875",
      "twoDigitsTop": "75",
      "twoDigitsBottom": "22"
    },
    {
      "id": "stock_china_a-2026-09-24",
      "drawDate": "2026-09-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "331697",
      "fourDigits": "1697",
      "threeDigitsTop": "697",
      "twoDigitsTop": "97",
      "twoDigitsBottom": "10"
    }
  ],
  "stock_hangseng_a": [
    {
      "id": "stock_hangseng_a-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "269741",
      "fourDigits": "9741",
      "threeDigitsTop": "741",
      "twoDigitsTop": "41",
      "twoDigitsBottom": "92"
    },
    {
      "id": "stock_hangseng_a-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "259349",
      "fourDigits": "9349",
      "threeDigitsTop": "349",
      "twoDigitsTop": "49",
      "twoDigitsBottom": "81"
    },
    {
      "id": "stock_hangseng_a-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "223068",
      "fourDigits": "3068",
      "threeDigitsTop": "068",
      "twoDigitsTop": "68",
      "twoDigitsBottom": "88"
    },
    {
      "id": "stock_hangseng_a-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "221480",
      "fourDigits": "1480",
      "threeDigitsTop": "480",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "16"
    },
    {
      "id": "stock_hangseng_a-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "200664",
      "fourDigits": "0664",
      "threeDigitsTop": "664",
      "twoDigitsTop": "64",
      "twoDigitsBottom": "97"
    },
    {
      "id": "stock_hangseng_a-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "187267",
      "fourDigits": "7267",
      "threeDigitsTop": "267",
      "twoDigitsTop": "67",
      "twoDigitsBottom": "14"
    },
    {
      "id": "stock_hangseng_a-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "195681",
      "fourDigits": "5681",
      "threeDigitsTop": "681",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "55"
    },
    {
      "id": "stock_hangseng_a-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "212636",
      "fourDigits": "2636",
      "threeDigitsTop": "636",
      "twoDigitsTop": "36",
      "twoDigitsBottom": "01"
    },
    {
      "id": "stock_hangseng_a-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "233237",
      "fourDigits": "3237",
      "threeDigitsTop": "237",
      "twoDigitsTop": "37",
      "twoDigitsBottom": "96"
    },
    {
      "id": "stock_hangseng_a-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "222741",
      "fourDigits": "2741",
      "threeDigitsTop": "741",
      "twoDigitsTop": "41",
      "twoDigitsBottom": "02"
    },
    {
      "id": "stock_hangseng_a-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "242443",
      "fourDigits": "2443",
      "threeDigitsTop": "443",
      "twoDigitsTop": "43",
      "twoDigitsBottom": "86"
    },
    {
      "id": "stock_hangseng_a-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "244329",
      "fourDigits": "4329",
      "threeDigitsTop": "329",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "49"
    },
    {
      "id": "stock_hangseng_a-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "255278",
      "fourDigits": "5278",
      "threeDigitsTop": "278",
      "twoDigitsTop": "78",
      "twoDigitsBottom": "92"
    },
    {
      "id": "stock_hangseng_a-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "235186",
      "fourDigits": "5186",
      "threeDigitsTop": "186",
      "twoDigitsTop": "86",
      "twoDigitsBottom": "34"
    },
    {
      "id": "stock_hangseng_a-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "227252",
      "fourDigits": "7252",
      "threeDigitsTop": "252",
      "twoDigitsTop": "52",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_hangseng_a-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "253662",
      "fourDigits": "3662",
      "threeDigitsTop": "662",
      "twoDigitsTop": "62",
      "twoDigitsBottom": "73"
    },
    {
      "id": "stock_hangseng_a-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "266335",
      "fourDigits": "6335",
      "threeDigitsTop": "335",
      "twoDigitsTop": "35",
      "twoDigitsBottom": "54"
    },
    {
      "id": "stock_hangseng_a-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "280089",
      "fourDigits": "0089",
      "threeDigitsTop": "089",
      "twoDigitsTop": "89",
      "twoDigitsBottom": "54"
    },
    {
      "id": "stock_hangseng_a-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "290243",
      "fourDigits": "0243",
      "threeDigitsTop": "243",
      "twoDigitsTop": "43",
      "twoDigitsBottom": "66"
    },
    {
      "id": "stock_hangseng_a-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "269477",
      "fourDigits": "9477",
      "threeDigitsTop": "477",
      "twoDigitsTop": "77",
      "twoDigitsBottom": "89"
    },
    {
      "id": "stock_hangseng_a-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "222688",
      "fourDigits": "2688",
      "threeDigitsTop": "688",
      "twoDigitsTop": "88",
      "twoDigitsBottom": "87"
    },
    {
      "id": "stock_hangseng_a-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "196601",
      "fourDigits": "6601",
      "threeDigitsTop": "601",
      "twoDigitsTop": "01",
      "twoDigitsBottom": "64"
    },
    {
      "id": "stock_hangseng_a-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "221965",
      "fourDigits": "1965",
      "threeDigitsTop": "965",
      "twoDigitsTop": "65",
      "twoDigitsBottom": "09"
    },
    {
      "id": "stock_hangseng_a-2026-11-23",
      "drawDate": "2026-11-23",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "238374",
      "fourDigits": "8374",
      "threeDigitsTop": "374",
      "twoDigitsTop": "74",
      "twoDigitsBottom": "06"
    },
    {
      "id": "stock_hangseng_a-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "241080",
      "fourDigits": "1080",
      "threeDigitsTop": "080",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "82"
    },
    {
      "id": "stock_hangseng_a-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "284162",
      "fourDigits": "4162",
      "threeDigitsTop": "162",
      "twoDigitsTop": "62",
      "twoDigitsBottom": "13"
    },
    {
      "id": "stock_hangseng_a-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "329475",
      "fourDigits": "9475",
      "threeDigitsTop": "475",
      "twoDigitsTop": "75",
      "twoDigitsBottom": "42"
    },
    {
      "id": "stock_hangseng_a-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "350817",
      "fourDigits": "0817",
      "threeDigitsTop": "817",
      "twoDigitsTop": "17",
      "twoDigitsBottom": "67"
    },
    {
      "id": "stock_hangseng_a-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "375384",
      "fourDigits": "5384",
      "threeDigitsTop": "384",
      "twoDigitsTop": "84",
      "twoDigitsBottom": "24"
    },
    {
      "id": "stock_hangseng_a-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "363760",
      "fourDigits": "3760",
      "threeDigitsTop": "760",
      "twoDigitsTop": "60",
      "twoDigitsBottom": "95"
    },
    {
      "id": "stock_hangseng_a-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "400855",
      "fourDigits": "0855",
      "threeDigitsTop": "855",
      "twoDigitsTop": "55",
      "twoDigitsBottom": "37"
    },
    {
      "id": "stock_hangseng_a-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "431592",
      "fourDigits": "1592",
      "threeDigitsTop": "592",
      "twoDigitsTop": "92",
      "twoDigitsBottom": "12"
    },
    {
      "id": "stock_hangseng_a-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "455704",
      "fourDigits": "5704",
      "threeDigitsTop": "704",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "09"
    },
    {
      "id": "stock_hangseng_a-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "444895",
      "fourDigits": "4895",
      "threeDigitsTop": "895",
      "twoDigitsTop": "95",
      "twoDigitsBottom": "91"
    },
    {
      "id": "stock_hangseng_a-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "448186",
      "fourDigits": "8186",
      "threeDigitsTop": "186",
      "twoDigitsTop": "86",
      "twoDigitsBottom": "12"
    },
    {
      "id": "stock_hangseng_a-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "479698",
      "fourDigits": "9698",
      "threeDigitsTop": "698",
      "twoDigitsTop": "98",
      "twoDigitsBottom": "48"
    },
    {
      "id": "stock_hangseng_a-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "391950",
      "fourDigits": "1950",
      "threeDigitsTop": "950",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "53"
    },
    {
      "id": "stock_hangseng_a-2026-11-03",
      "drawDate": "2026-11-03",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 3 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "352597",
      "fourDigits": "2597",
      "threeDigitsTop": "597",
      "twoDigitsTop": "97",
      "twoDigitsBottom": "65"
    },
    {
      "id": "stock_hangseng_a-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "339332",
      "fourDigits": "9332",
      "threeDigitsTop": "332",
      "twoDigitsTop": "32",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_hangseng_a-2026-10-30",
      "drawDate": "2026-10-30",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "329442",
      "fourDigits": "9442",
      "threeDigitsTop": "442",
      "twoDigitsTop": "42",
      "twoDigitsBottom": "77"
    },
    {
      "id": "stock_hangseng_a-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "295865",
      "fourDigits": "5865",
      "threeDigitsTop": "865",
      "twoDigitsTop": "65",
      "twoDigitsBottom": "18"
    },
    {
      "id": "stock_hangseng_a-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "309483",
      "fourDigits": "9483",
      "threeDigitsTop": "483",
      "twoDigitsTop": "83",
      "twoDigitsBottom": "51"
    },
    {
      "id": "stock_hangseng_a-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "304132",
      "fourDigits": "4132",
      "threeDigitsTop": "132",
      "twoDigitsTop": "32",
      "twoDigitsBottom": "49"
    },
    {
      "id": "stock_hangseng_a-2026-10-26",
      "drawDate": "2026-10-26",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "321181",
      "fourDigits": "1181",
      "threeDigitsTop": "181",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "44"
    },
    {
      "id": "stock_hangseng_a-2026-10-23",
      "drawDate": "2026-10-23",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 23 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "309337",
      "fourDigits": "9337",
      "threeDigitsTop": "337",
      "twoDigitsTop": "37",
      "twoDigitsBottom": "69"
    },
    {
      "id": "stock_hangseng_a-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "293468",
      "fourDigits": "3468",
      "threeDigitsTop": "468",
      "twoDigitsTop": "68",
      "twoDigitsBottom": "19"
    },
    {
      "id": "stock_hangseng_a-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "365187",
      "fourDigits": "5187",
      "threeDigitsTop": "187",
      "twoDigitsTop": "87",
      "twoDigitsBottom": "87"
    },
    {
      "id": "stock_hangseng_a-2026-10-20",
      "drawDate": "2026-10-20",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 20 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "386774",
      "fourDigits": "6774",
      "threeDigitsTop": "774",
      "twoDigitsTop": "74",
      "twoDigitsBottom": "09"
    },
    {
      "id": "stock_hangseng_a-2026-10-16",
      "drawDate": "2026-10-16",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 16 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "418683",
      "fourDigits": "8683",
      "threeDigitsTop": "683",
      "twoDigitsTop": "83",
      "twoDigitsBottom": "11"
    },
    {
      "id": "stock_hangseng_a-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "406272",
      "fourDigits": "6272",
      "threeDigitsTop": "272",
      "twoDigitsTop": "72",
      "twoDigitsBottom": "45"
    },
    {
      "id": "stock_hangseng_a-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "431417",
      "fourDigits": "1417",
      "threeDigitsTop": "417",
      "twoDigitsTop": "17",
      "twoDigitsBottom": "05"
    },
    {
      "id": "stock_hangseng_a-2026-10-13",
      "drawDate": "2026-10-13",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 13 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "434522",
      "fourDigits": "4522",
      "threeDigitsTop": "522",
      "twoDigitsTop": "22",
      "twoDigitsBottom": "02"
    },
    {
      "id": "stock_hangseng_a-2026-10-12",
      "drawDate": "2026-10-12",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 12 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "427120",
      "fourDigits": "7120",
      "threeDigitsTop": "120",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "85"
    },
    {
      "id": "stock_hangseng_a-2026-10-09",
      "drawDate": "2026-10-09",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 9 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "421135",
      "fourDigits": "1135",
      "threeDigitsTop": "135",
      "twoDigitsTop": "35",
      "twoDigitsBottom": "56"
    },
    {
      "id": "stock_hangseng_a-2026-10-08",
      "drawDate": "2026-10-08",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 8 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "378579",
      "fourDigits": "8579",
      "threeDigitsTop": "579",
      "twoDigitsTop": "79",
      "twoDigitsBottom": "71"
    },
    {
      "id": "stock_hangseng_a-2026-10-07",
      "drawDate": "2026-10-07",
      "drawDateThai": "\u0E1E\u0E38\u0E18 7 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "413050",
      "fourDigits": "3050",
      "threeDigitsTop": "050",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "06"
    },
    {
      "id": "stock_hangseng_a-2026-10-06",
      "drawDate": "2026-10-06",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 6 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "428056",
      "fourDigits": "8056",
      "threeDigitsTop": "056",
      "twoDigitsTop": "56",
      "twoDigitsBottom": "22"
    },
    {
      "id": "stock_hangseng_a-2026-10-05",
      "drawDate": "2026-10-05",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 5 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "404034",
      "fourDigits": "4034",
      "threeDigitsTop": "034",
      "twoDigitsTop": "34",
      "twoDigitsBottom": "05"
    },
    {
      "id": "stock_hangseng_a-2026-10-02",
      "drawDate": "2026-10-02",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 2 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "397229",
      "fourDigits": "7229",
      "threeDigitsTop": "229",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "98"
    },
    {
      "id": "stock_hangseng_a-2026-09-30",
      "drawDate": "2026-09-30",
      "drawDateThai": "\u0E1E\u0E38\u0E18 30 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "461327",
      "fourDigits": "1327",
      "threeDigitsTop": "327",
      "twoDigitsTop": "27",
      "twoDigitsBottom": "70"
    }
  ],
  "stock_singapore": [
    {
      "id": "stock_singapore-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "482570",
      "fourDigits": "2570",
      "threeDigitsTop": "570",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "58"
    },
    {
      "id": "stock_singapore-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "480612",
      "fourDigits": "0612",
      "threeDigitsTop": "612",
      "twoDigitsTop": "12",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_singapore-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "478402",
      "fourDigits": "8402",
      "threeDigitsTop": "402",
      "twoDigitsTop": "02",
      "twoDigitsBottom": "63"
    },
    {
      "id": "stock_singapore-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "477439",
      "fourDigits": "7439",
      "threeDigitsTop": "439",
      "twoDigitsTop": "39",
      "twoDigitsBottom": "96"
    },
    {
      "id": "stock_singapore-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "470543",
      "fourDigits": "0543",
      "threeDigitsTop": "543",
      "twoDigitsTop": "43",
      "twoDigitsBottom": "58"
    },
    {
      "id": "stock_singapore-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "468785",
      "fourDigits": "8785",
      "threeDigitsTop": "785",
      "twoDigitsTop": "85",
      "twoDigitsBottom": "95"
    },
    {
      "id": "stock_singapore-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "475480",
      "fourDigits": "5480",
      "threeDigitsTop": "480",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "72"
    },
    {
      "id": "stock_singapore-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "475952",
      "fourDigits": "5952",
      "threeDigitsTop": "952",
      "twoDigitsTop": "52",
      "twoDigitsBottom": "32"
    },
    {
      "id": "stock_singapore-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "482184",
      "fourDigits": "2184",
      "threeDigitsTop": "184",
      "twoDigitsTop": "84",
      "twoDigitsBottom": "55"
    },
    {
      "id": "stock_singapore-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "477729",
      "fourDigits": "7729",
      "threeDigitsTop": "729",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "85"
    },
    {
      "id": "stock_singapore-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "490914",
      "fourDigits": "0914",
      "threeDigitsTop": "914",
      "twoDigitsTop": "14",
      "twoDigitsBottom": "96"
    },
    {
      "id": "stock_singapore-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "490618",
      "fourDigits": "0618",
      "threeDigitsTop": "618",
      "twoDigitsTop": "18",
      "twoDigitsBottom": "25"
    },
    {
      "id": "stock_singapore-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "494043",
      "fourDigits": "4043",
      "threeDigitsTop": "043",
      "twoDigitsTop": "43",
      "twoDigitsBottom": "86"
    },
    {
      "id": "stock_singapore-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "494229",
      "fourDigits": "4229",
      "threeDigitsTop": "229",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "12"
    },
    {
      "id": "stock_singapore-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "500841",
      "fourDigits": "0841",
      "threeDigitsTop": "841",
      "twoDigitsTop": "41",
      "twoDigitsBottom": "43"
    },
    {
      "id": "stock_singapore-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "501484",
      "fourDigits": "1484",
      "threeDigitsTop": "484",
      "twoDigitsTop": "84",
      "twoDigitsBottom": "09"
    },
    {
      "id": "stock_singapore-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "497275",
      "fourDigits": "7275",
      "threeDigitsTop": "275",
      "twoDigitsTop": "75",
      "twoDigitsBottom": "94"
    },
    {
      "id": "stock_singapore-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "499869",
      "fourDigits": "9869",
      "threeDigitsTop": "869",
      "twoDigitsTop": "69",
      "twoDigitsBottom": "13"
    },
    {
      "id": "stock_singapore-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "498856",
      "fourDigits": "8856",
      "threeDigitsTop": "856",
      "twoDigitsTop": "56",
      "twoDigitsBottom": "67"
    },
    {
      "id": "stock_singapore-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "499523",
      "fourDigits": "9523",
      "threeDigitsTop": "523",
      "twoDigitsTop": "23",
      "twoDigitsBottom": "59"
    },
    {
      "id": "stock_singapore-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "496264",
      "fourDigits": "6264",
      "threeDigitsTop": "264",
      "twoDigitsTop": "64",
      "twoDigitsBottom": "81"
    },
    {
      "id": "stock_singapore-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "493083",
      "fourDigits": "3083",
      "threeDigitsTop": "083",
      "twoDigitsTop": "83",
      "twoDigitsBottom": "04"
    },
    {
      "id": "stock_singapore-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "495887",
      "fourDigits": "5887",
      "threeDigitsTop": "887",
      "twoDigitsTop": "87",
      "twoDigitsBottom": "06"
    },
    {
      "id": "stock_singapore-2026-11-23",
      "drawDate": "2026-11-23",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "495381",
      "fourDigits": "5381",
      "threeDigitsTop": "381",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "36"
    },
    {
      "id": "stock_singapore-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "497517",
      "fourDigits": "7517",
      "threeDigitsTop": "517",
      "twoDigitsTop": "17",
      "twoDigitsBottom": "32"
    },
    {
      "id": "stock_singapore-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "507949",
      "fourDigits": "7949",
      "threeDigitsTop": "949",
      "twoDigitsTop": "49",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_singapore-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "505489",
      "fourDigits": "5489",
      "threeDigitsTop": "489",
      "twoDigitsTop": "89",
      "twoDigitsBottom": "24"
    },
    {
      "id": "stock_singapore-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "510913",
      "fourDigits": "0913",
      "threeDigitsTop": "913",
      "twoDigitsTop": "13",
      "twoDigitsBottom": "05"
    },
    {
      "id": "stock_singapore-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "518318",
      "fourDigits": "8318",
      "threeDigitsTop": "318",
      "twoDigitsTop": "18",
      "twoDigitsBottom": "66"
    },
    {
      "id": "stock_singapore-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "523184",
      "fourDigits": "3184",
      "threeDigitsTop": "184",
      "twoDigitsTop": "84",
      "twoDigitsBottom": "86"
    },
    {
      "id": "stock_singapore-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "528270",
      "fourDigits": "8270",
      "threeDigitsTop": "270",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "96"
    },
    {
      "id": "stock_singapore-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "528966",
      "fourDigits": "8966",
      "threeDigitsTop": "966",
      "twoDigitsTop": "66",
      "twoDigitsBottom": "07"
    },
    {
      "id": "stock_singapore-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "525859",
      "fourDigits": "5859",
      "threeDigitsTop": "859",
      "twoDigitsTop": "59",
      "twoDigitsBottom": "42"
    },
    {
      "id": "stock_singapore-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "517917",
      "fourDigits": "7917",
      "threeDigitsTop": "917",
      "twoDigitsTop": "17",
      "twoDigitsBottom": "08"
    },
    {
      "id": "stock_singapore-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "529625",
      "fourDigits": "9625",
      "threeDigitsTop": "625",
      "twoDigitsTop": "25",
      "twoDigitsBottom": "62"
    },
    {
      "id": "stock_singapore-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "526863",
      "fourDigits": "6863",
      "threeDigitsTop": "863",
      "twoDigitsTop": "63",
      "twoDigitsBottom": "66"
    },
    {
      "id": "stock_singapore-2026-11-03",
      "drawDate": "2026-11-03",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 3 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "526929",
      "fourDigits": "6929",
      "threeDigitsTop": "929",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "54"
    },
    {
      "id": "stock_singapore-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "530383",
      "fourDigits": "0383",
      "threeDigitsTop": "383",
      "twoDigitsTop": "83",
      "twoDigitsBottom": "91"
    },
    {
      "id": "stock_singapore-2026-10-30",
      "drawDate": "2026-10-30",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "537674",
      "fourDigits": "7674",
      "threeDigitsTop": "674",
      "twoDigitsTop": "74",
      "twoDigitsBottom": "29"
    },
    {
      "id": "stock_singapore-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "539603",
      "fourDigits": "9603",
      "threeDigitsTop": "603",
      "twoDigitsTop": "03",
      "twoDigitsBottom": "88"
    },
    {
      "id": "stock_singapore-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "539791",
      "fourDigits": "9791",
      "threeDigitsTop": "791",
      "twoDigitsTop": "91",
      "twoDigitsBottom": "88"
    },
    {
      "id": "stock_singapore-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "539703",
      "fourDigits": "9703",
      "threeDigitsTop": "703",
      "twoDigitsTop": "03",
      "twoDigitsBottom": "88"
    },
    {
      "id": "stock_singapore-2026-10-26",
      "drawDate": "2026-10-26",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "541591",
      "fourDigits": "1591",
      "threeDigitsTop": "591",
      "twoDigitsTop": "91",
      "twoDigitsBottom": "25"
    },
    {
      "id": "stock_singapore-2026-10-23",
      "drawDate": "2026-10-23",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 23 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "542216",
      "fourDigits": "2216",
      "threeDigitsTop": "216",
      "twoDigitsTop": "16",
      "twoDigitsBottom": "02"
    },
    {
      "id": "stock_singapore-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "541514",
      "fourDigits": "1514",
      "threeDigitsTop": "514",
      "twoDigitsTop": "14",
      "twoDigitsBottom": "85"
    },
    {
      "id": "stock_singapore-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "543799",
      "fourDigits": "3799",
      "threeDigitsTop": "799",
      "twoDigitsTop": "99",
      "twoDigitsBottom": "97"
    },
    {
      "id": "stock_singapore-2026-10-20",
      "drawDate": "2026-10-20",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 20 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "540402",
      "fourDigits": "0402",
      "threeDigitsTop": "402",
      "twoDigitsTop": "02",
      "twoDigitsBottom": "98"
    },
    {
      "id": "stock_singapore-2026-10-19",
      "drawDate": "2026-10-19",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 19 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "541200",
      "fourDigits": "1200",
      "threeDigitsTop": "200",
      "twoDigitsTop": "00",
      "twoDigitsBottom": "53"
    },
    {
      "id": "stock_singapore-2026-10-16",
      "drawDate": "2026-10-16",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 16 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "541553",
      "fourDigits": "1553",
      "threeDigitsTop": "553",
      "twoDigitsTop": "53",
      "twoDigitsBottom": "03"
    },
    {
      "id": "stock_singapore-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "540350",
      "fourDigits": "0350",
      "threeDigitsTop": "350",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "83"
    },
    {
      "id": "stock_singapore-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "542333",
      "fourDigits": "2333",
      "threeDigitsTop": "333",
      "twoDigitsTop": "33",
      "twoDigitsBottom": "17"
    },
    {
      "id": "stock_singapore-2026-10-13",
      "drawDate": "2026-10-13",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 13 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "543050",
      "fourDigits": "3050",
      "threeDigitsTop": "050",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "02"
    },
    {
      "id": "stock_singapore-2026-10-12",
      "drawDate": "2026-10-12",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 12 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "541548",
      "fourDigits": "1548",
      "threeDigitsTop": "548",
      "twoDigitsTop": "48",
      "twoDigitsBottom": "59"
    },
    {
      "id": "stock_singapore-2026-10-09",
      "drawDate": "2026-10-09",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 9 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "540189",
      "fourDigits": "0189",
      "threeDigitsTop": "189",
      "twoDigitsTop": "89",
      "twoDigitsBottom": "07"
    },
    {
      "id": "stock_singapore-2026-10-08",
      "drawDate": "2026-10-08",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 8 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "541296",
      "fourDigits": "1296",
      "threeDigitsTop": "296",
      "twoDigitsTop": "96",
      "twoDigitsBottom": "48"
    },
    {
      "id": "stock_singapore-2026-10-07",
      "drawDate": "2026-10-07",
      "drawDateThai": "\u0E1E\u0E38\u0E18 7 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "560844",
      "fourDigits": "0844",
      "threeDigitsTop": "844",
      "twoDigitsTop": "44",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_singapore-2026-10-06",
      "drawDate": "2026-10-06",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 6 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "570154",
      "fourDigits": "0154",
      "threeDigitsTop": "154",
      "twoDigitsTop": "54",
      "twoDigitsBottom": "21"
    },
    {
      "id": "stock_singapore-2026-10-05",
      "drawDate": "2026-10-05",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 5 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "566433",
      "fourDigits": "6433",
      "threeDigitsTop": "433",
      "twoDigitsTop": "33",
      "twoDigitsBottom": "51"
    },
    {
      "id": "stock_singapore-2026-10-02",
      "drawDate": "2026-10-02",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 2 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "563482",
      "fourDigits": "3482",
      "threeDigitsTop": "482",
      "twoDigitsTop": "82",
      "twoDigitsBottom": "85"
    },
    {
      "id": "stock_singapore-2026-10-01",
      "drawDate": "2026-10-01",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 1 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "566767",
      "fourDigits": "6767",
      "threeDigitsTop": "767",
      "twoDigitsTop": "67",
      "twoDigitsBottom": "21"
    }
  ],
  "stock_thai": [
    {
      "id": "stock_thai-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "146437",
      "fourDigits": "6437",
      "threeDigitsTop": "437",
      "twoDigitsTop": "37",
      "twoDigitsBottom": "94"
    },
    {
      "id": "stock_thai-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "145343",
      "fourDigits": "5343",
      "threeDigitsTop": "343",
      "twoDigitsTop": "43",
      "twoDigitsBottom": "23"
    },
    {
      "id": "stock_thai-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "145466",
      "fourDigits": "5466",
      "threeDigitsTop": "466",
      "twoDigitsTop": "66",
      "twoDigitsBottom": "92"
    },
    {
      "id": "stock_thai-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "145174",
      "fourDigits": "5174",
      "threeDigitsTop": "174",
      "twoDigitsTop": "74",
      "twoDigitsBottom": "53"
    },
    {
      "id": "stock_thai-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "144121",
      "fourDigits": "4121",
      "threeDigitsTop": "121",
      "twoDigitsTop": "21",
      "twoDigitsBottom": "41"
    },
    {
      "id": "stock_thai-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "143980",
      "fourDigits": "3980",
      "threeDigitsTop": "980",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "69"
    },
    {
      "id": "stock_thai-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "144149",
      "fourDigits": "4149",
      "threeDigitsTop": "149",
      "twoDigitsTop": "49",
      "twoDigitsBottom": "94"
    },
    {
      "id": "stock_thai-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "145043",
      "fourDigits": "5043",
      "threeDigitsTop": "043",
      "twoDigitsTop": "43",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_thai-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "143603",
      "fourDigits": "3603",
      "threeDigitsTop": "603",
      "twoDigitsTop": "03",
      "twoDigitsBottom": "41"
    },
    {
      "id": "stock_thai-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "145544",
      "fourDigits": "5544",
      "threeDigitsTop": "544",
      "twoDigitsTop": "44",
      "twoDigitsBottom": "13"
    },
    {
      "id": "stock_thai-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "146757",
      "fourDigits": "6757",
      "threeDigitsTop": "757",
      "twoDigitsTop": "57",
      "twoDigitsBottom": "35"
    },
    {
      "id": "stock_thai-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "146722",
      "fourDigits": "6722",
      "threeDigitsTop": "722",
      "twoDigitsTop": "22",
      "twoDigitsBottom": "85"
    },
    {
      "id": "stock_thai-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "147707",
      "fourDigits": "7707",
      "threeDigitsTop": "707",
      "twoDigitsTop": "07",
      "twoDigitsBottom": "03"
    },
    {
      "id": "stock_thai-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "145704",
      "fourDigits": "5704",
      "threeDigitsTop": "704",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "47"
    },
    {
      "id": "stock_thai-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "146751",
      "fourDigits": "6751",
      "threeDigitsTop": "751",
      "twoDigitsTop": "51",
      "twoDigitsBottom": "16"
    },
    {
      "id": "stock_thai-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "147067",
      "fourDigits": "7067",
      "threeDigitsTop": "067",
      "twoDigitsTop": "67",
      "twoDigitsBottom": "38"
    },
    {
      "id": "stock_thai-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "144029",
      "fourDigits": "4029",
      "threeDigitsTop": "029",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "85"
    },
    {
      "id": "stock_thai-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "141444",
      "fourDigits": "1444",
      "threeDigitsTop": "444",
      "twoDigitsTop": "44",
      "twoDigitsBottom": "06"
    },
    {
      "id": "stock_thai-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "142850",
      "fourDigits": "2850",
      "threeDigitsTop": "850",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "15"
    },
    {
      "id": "stock_thai-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "145165",
      "fourDigits": "5165",
      "threeDigitsTop": "165",
      "twoDigitsTop": "65",
      "twoDigitsBottom": "84"
    },
    {
      "id": "stock_thai-2026-11-23",
      "drawDate": "2026-11-23",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "145449",
      "fourDigits": "5449",
      "threeDigitsTop": "449",
      "twoDigitsTop": "49",
      "twoDigitsBottom": "21"
    },
    {
      "id": "stock_thai-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "145328",
      "fourDigits": "5328",
      "threeDigitsTop": "328",
      "twoDigitsTop": "28",
      "twoDigitsBottom": "86"
    },
    {
      "id": "stock_thai-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "147014",
      "fourDigits": "7014",
      "threeDigitsTop": "014",
      "twoDigitsTop": "14",
      "twoDigitsBottom": "24"
    },
    {
      "id": "stock_thai-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "147138",
      "fourDigits": "7138",
      "threeDigitsTop": "138",
      "twoDigitsTop": "38",
      "twoDigitsBottom": "12"
    },
    {
      "id": "stock_thai-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "147450",
      "fourDigits": "7450",
      "threeDigitsTop": "450",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_thai-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "149890",
      "fourDigits": "9890",
      "threeDigitsTop": "890",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "19"
    },
    {
      "id": "stock_thai-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "150509",
      "fourDigits": "0509",
      "threeDigitsTop": "509",
      "twoDigitsTop": "09",
      "twoDigitsBottom": "17"
    },
    {
      "id": "stock_thai-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "149992",
      "fourDigits": "9992",
      "threeDigitsTop": "992",
      "twoDigitsTop": "92",
      "twoDigitsBottom": "82"
    },
    {
      "id": "stock_thai-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "150274",
      "fourDigits": "0274",
      "threeDigitsTop": "274",
      "twoDigitsTop": "74",
      "twoDigitsBottom": "37"
    },
    {
      "id": "stock_thai-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "149537",
      "fourDigits": "9537",
      "threeDigitsTop": "537",
      "twoDigitsTop": "37",
      "twoDigitsBottom": "38"
    },
    {
      "id": "stock_thai-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "147299",
      "fourDigits": "7299",
      "threeDigitsTop": "299",
      "twoDigitsTop": "99",
      "twoDigitsBottom": "81"
    },
    {
      "id": "stock_thai-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "146518",
      "fourDigits": "6518",
      "threeDigitsTop": "518",
      "twoDigitsTop": "18",
      "twoDigitsBottom": "16"
    },
    {
      "id": "stock_thai-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "149734",
      "fourDigits": "9734",
      "threeDigitsTop": "734",
      "twoDigitsTop": "34",
      "twoDigitsBottom": "75"
    },
    {
      "id": "stock_thai-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "150309",
      "fourDigits": "0309",
      "threeDigitsTop": "309",
      "twoDigitsTop": "09",
      "twoDigitsBottom": "85"
    },
    {
      "id": "stock_thai-2026-11-03",
      "drawDate": "2026-11-03",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 3 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "149124",
      "fourDigits": "9124",
      "threeDigitsTop": "124",
      "twoDigitsTop": "24",
      "twoDigitsBottom": "44"
    },
    {
      "id": "stock_thai-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "150868",
      "fourDigits": "0868",
      "threeDigitsTop": "868",
      "twoDigitsTop": "68",
      "twoDigitsBottom": "34"
    },
    {
      "id": "stock_thai-2026-10-30",
      "drawDate": "2026-10-30",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "151502",
      "fourDigits": "1502",
      "threeDigitsTop": "502",
      "twoDigitsTop": "02",
      "twoDigitsBottom": "19"
    },
    {
      "id": "stock_thai-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "154721",
      "fourDigits": "4721",
      "threeDigitsTop": "721",
      "twoDigitsTop": "21",
      "twoDigitsBottom": "49"
    },
    {
      "id": "stock_thai-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "156670",
      "fourDigits": "6670",
      "threeDigitsTop": "670",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "99"
    },
    {
      "id": "stock_thai-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "157569",
      "fourDigits": "7569",
      "threeDigitsTop": "569",
      "twoDigitsTop": "69",
      "twoDigitsBottom": "88"
    },
    {
      "id": "stock_thai-2026-10-26",
      "drawDate": "2026-10-26",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "157857",
      "fourDigits": "7857",
      "threeDigitsTop": "857",
      "twoDigitsTop": "57",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_thai-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "156397",
      "fourDigits": "6397",
      "threeDigitsTop": "397",
      "twoDigitsTop": "97",
      "twoDigitsBottom": "82"
    },
    {
      "id": "stock_thai-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "155315",
      "fourDigits": "5315",
      "threeDigitsTop": "315",
      "twoDigitsTop": "15",
      "twoDigitsBottom": "98"
    },
    {
      "id": "stock_thai-2026-10-20",
      "drawDate": "2026-10-20",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 20 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "155713",
      "fourDigits": "5713",
      "threeDigitsTop": "713",
      "twoDigitsTop": "13",
      "twoDigitsBottom": "73"
    },
    {
      "id": "stock_thai-2026-10-19",
      "drawDate": "2026-10-19",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 19 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "157286",
      "fourDigits": "7286",
      "threeDigitsTop": "286",
      "twoDigitsTop": "86",
      "twoDigitsBottom": "93"
    },
    {
      "id": "stock_thai-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "156993",
      "fourDigits": "6993",
      "threeDigitsTop": "993",
      "twoDigitsTop": "93",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_thai-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "157753",
      "fourDigits": "7753",
      "threeDigitsTop": "753",
      "twoDigitsTop": "53",
      "twoDigitsBottom": "24"
    },
    {
      "id": "stock_thai-2026-10-12",
      "drawDate": "2026-10-12",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 12 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "157029",
      "fourDigits": "7029",
      "threeDigitsTop": "029",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "11"
    },
    {
      "id": "stock_thai-2026-10-09",
      "drawDate": "2026-10-09",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 9 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "157440",
      "fourDigits": "7440",
      "threeDigitsTop": "440",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "17"
    },
    {
      "id": "stock_thai-2026-10-08",
      "drawDate": "2026-10-08",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 8 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "157023",
      "fourDigits": "7023",
      "threeDigitsTop": "023",
      "twoDigitsTop": "23",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_thai-2026-10-07",
      "drawDate": "2026-10-07",
      "drawDateThai": "\u0E1E\u0E38\u0E18 7 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "158713",
      "fourDigits": "8713",
      "threeDigitsTop": "713",
      "twoDigitsTop": "13",
      "twoDigitsBottom": "48"
    },
    {
      "id": "stock_thai-2026-10-06",
      "drawDate": "2026-10-06",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 6 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "158065",
      "fourDigits": "8065",
      "threeDigitsTop": "065",
      "twoDigitsTop": "65",
      "twoDigitsBottom": "99"
    },
    {
      "id": "stock_thai-2026-10-05",
      "drawDate": "2026-10-05",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 5 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "157366",
      "fourDigits": "7366",
      "threeDigitsTop": "366",
      "twoDigitsTop": "66",
      "twoDigitsBottom": "76"
    },
    {
      "id": "stock_thai-2026-10-02",
      "drawDate": "2026-10-02",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 2 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "156990",
      "fourDigits": "6990",
      "threeDigitsTop": "990",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "93"
    },
    {
      "id": "stock_thai-2026-10-01",
      "drawDate": "2026-10-01",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 1 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "156197",
      "fourDigits": "6197",
      "threeDigitsTop": "197",
      "twoDigitsTop": "97",
      "twoDigitsBottom": "81"
    },
    {
      "id": "stock_thai-2026-09-30",
      "drawDate": "2026-09-30",
      "drawDateThai": "\u0E1E\u0E38\u0E18 30 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "155716",
      "fourDigits": "5716",
      "threeDigitsTop": "716",
      "twoDigitsTop": "16",
      "twoDigitsBottom": "32"
    },
    {
      "id": "stock_thai-2026-09-29",
      "drawDate": "2026-09-29",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 29 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "159748",
      "fourDigits": "9748",
      "threeDigitsTop": "748",
      "twoDigitsTop": "48",
      "twoDigitsBottom": "19"
    }
  ],
  "stock_india": [
    {
      "id": "stock_india-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "217920",
      "fourDigits": "7920",
      "threeDigitsTop": "920",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "13"
    },
    {
      "id": "stock_india-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "296533",
      "fourDigits": "6533",
      "threeDigitsTop": "533",
      "twoDigitsTop": "33",
      "twoDigitsBottom": "77"
    },
    {
      "id": "stock_india-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "283156",
      "fourDigits": "3156",
      "threeDigitsTop": "156",
      "twoDigitsTop": "56",
      "twoDigitsBottom": "26"
    },
    {
      "id": "stock_india-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "327782",
      "fourDigits": "7782",
      "threeDigitsTop": "782",
      "twoDigitsTop": "82",
      "twoDigitsBottom": "58"
    },
    {
      "id": "stock_india-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "365440",
      "fourDigits": "5440",
      "threeDigitsTop": "440",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "85"
    },
    {
      "id": "stock_india-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "358655",
      "fourDigits": "8655",
      "threeDigitsTop": "655",
      "twoDigitsTop": "55",
      "twoDigitsBottom": "23"
    },
    {
      "id": "stock_india-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "353732",
      "fourDigits": "3732",
      "threeDigitsTop": "732",
      "twoDigitsTop": "32",
      "twoDigitsBottom": "59"
    },
    {
      "id": "stock_india-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "445991",
      "fourDigits": "5991",
      "threeDigitsTop": "991",
      "twoDigitsTop": "91",
      "twoDigitsBottom": "64"
    },
    {
      "id": "stock_india-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "460255",
      "fourDigits": "0255",
      "threeDigitsTop": "255",
      "twoDigitsTop": "55",
      "twoDigitsBottom": "64"
    },
    {
      "id": "stock_india-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "460519",
      "fourDigits": "0519",
      "threeDigitsTop": "519",
      "twoDigitsTop": "19",
      "twoDigitsBottom": "41"
    },
    {
      "id": "stock_india-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "383977",
      "fourDigits": "3977",
      "threeDigitsTop": "977",
      "twoDigitsTop": "77",
      "twoDigitsBottom": "68"
    },
    {
      "id": "stock_india-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "451245",
      "fourDigits": "1245",
      "threeDigitsTop": "245",
      "twoDigitsTop": "45",
      "twoDigitsBottom": "52"
    },
    {
      "id": "stock_india-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "440694",
      "fourDigits": "0694",
      "threeDigitsTop": "694",
      "twoDigitsTop": "94",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_india-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "447813",
      "fourDigits": "7813",
      "threeDigitsTop": "813",
      "twoDigitsTop": "13",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_india-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "379694",
      "fourDigits": "9694",
      "threeDigitsTop": "694",
      "twoDigitsTop": "94",
      "twoDigitsBottom": "57"
    },
    {
      "id": "stock_india-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "336737",
      "fourDigits": "6737",
      "threeDigitsTop": "737",
      "twoDigitsTop": "37",
      "twoDigitsBottom": "32"
    },
    {
      "id": "stock_india-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "363069",
      "fourDigits": "3069",
      "threeDigitsTop": "069",
      "twoDigitsTop": "69",
      "twoDigitsBottom": "39"
    },
    {
      "id": "stock_india-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "448308",
      "fourDigits": "8308",
      "threeDigitsTop": "308",
      "twoDigitsTop": "08",
      "twoDigitsBottom": "95"
    },
    {
      "id": "stock_india-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "502102",
      "fourDigits": "2102",
      "threeDigitsTop": "102",
      "twoDigitsTop": "02",
      "twoDigitsBottom": "77"
    },
    {
      "id": "stock_india-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "333926",
      "fourDigits": "3926",
      "threeDigitsTop": "926",
      "twoDigitsTop": "26",
      "twoDigitsBottom": "34"
    },
    {
      "id": "stock_india-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "432859",
      "fourDigits": "2859",
      "threeDigitsTop": "859",
      "twoDigitsTop": "59",
      "twoDigitsBottom": "31"
    },
    {
      "id": "stock_india-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "393828",
      "fourDigits": "3828",
      "threeDigitsTop": "828",
      "twoDigitsTop": "28",
      "twoDigitsBottom": "29"
    },
    {
      "id": "stock_india-2026-11-23",
      "drawDate": "2026-11-23",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "243599",
      "fourDigits": "3599",
      "threeDigitsTop": "599",
      "twoDigitsTop": "99",
      "twoDigitsBottom": "72"
    },
    {
      "id": "stock_india-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "391971",
      "fourDigits": "1971",
      "threeDigitsTop": "971",
      "twoDigitsTop": "71",
      "twoDigitsBottom": "96"
    },
    {
      "id": "stock_india-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "302175",
      "fourDigits": "2175",
      "threeDigitsTop": "175",
      "twoDigitsTop": "75",
      "twoDigitsBottom": "94"
    },
    {
      "id": "stock_india-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "203181",
      "fourDigits": "3181",
      "threeDigitsTop": "181",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "38"
    },
    {
      "id": "stock_india-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "253219",
      "fourDigits": "3219",
      "threeDigitsTop": "219",
      "twoDigitsTop": "19",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_india-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "210479",
      "fourDigits": "0479",
      "threeDigitsTop": "479",
      "twoDigitsTop": "79",
      "twoDigitsBottom": "34"
    },
    {
      "id": "stock_india-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "159245",
      "fourDigits": "9245",
      "threeDigitsTop": "245",
      "twoDigitsTop": "45",
      "twoDigitsBottom": "55"
    },
    {
      "id": "stock_india-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "191101",
      "fourDigits": "1101",
      "threeDigitsTop": "101",
      "twoDigitsTop": "01",
      "twoDigitsBottom": "61"
    },
    {
      "id": "stock_india-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "187940",
      "fourDigits": "7940",
      "threeDigitsTop": "940",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "75"
    },
    {
      "id": "stock_india-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "110665",
      "fourDigits": "0665",
      "threeDigitsTop": "665",
      "twoDigitsTop": "65",
      "twoDigitsBottom": "63"
    },
    {
      "id": "stock_india-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "102802",
      "fourDigits": "2802",
      "threeDigitsTop": "802",
      "twoDigitsTop": "02",
      "twoDigitsBottom": "02"
    },
    {
      "id": "stock_india-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "931001",
      "fourDigits": "1001",
      "threeDigitsTop": "001",
      "twoDigitsTop": "01",
      "twoDigitsBottom": "61"
    },
    {
      "id": "stock_india-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "730140",
      "fourDigits": "0140",
      "threeDigitsTop": "140",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "55"
    },
    {
      "id": "stock_india-2026-11-03",
      "drawDate": "2026-11-03",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 3 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "691785",
      "fourDigits": "1785",
      "threeDigitsTop": "785",
      "twoDigitsTop": "85",
      "twoDigitsBottom": "07"
    },
    {
      "id": "stock_india-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "569278",
      "fourDigits": "9278",
      "threeDigitsTop": "278",
      "twoDigitsTop": "78",
      "twoDigitsBottom": "25"
    },
    {
      "id": "stock_india-2026-10-30",
      "drawDate": "2026-10-30",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "445953",
      "fourDigits": "5953",
      "threeDigitsTop": "953",
      "twoDigitsTop": "53",
      "twoDigitsBottom": "49"
    },
    {
      "id": "stock_india-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "415104",
      "fourDigits": "5104",
      "threeDigitsTop": "104",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "01"
    },
    {
      "id": "stock_india-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "324603",
      "fourDigits": "4603",
      "threeDigitsTop": "603",
      "twoDigitsTop": "03",
      "twoDigitsBottom": "64"
    },
    {
      "id": "stock_india-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "359867",
      "fourDigits": "9867",
      "threeDigitsTop": "867",
      "twoDigitsTop": "67",
      "twoDigitsBottom": "08"
    },
    {
      "id": "stock_india-2026-10-26",
      "drawDate": "2026-10-26",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "360675",
      "fourDigits": "0675",
      "threeDigitsTop": "675",
      "twoDigitsTop": "75",
      "twoDigitsBottom": "92"
    },
    {
      "id": "stock_india-2026-10-23",
      "drawDate": "2026-10-23",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 23 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "312383",
      "fourDigits": "2383",
      "threeDigitsTop": "383",
      "twoDigitsTop": "83",
      "twoDigitsBottom": "56"
    },
    {
      "id": "stock_india-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "324939",
      "fourDigits": "4939",
      "threeDigitsTop": "939",
      "twoDigitsTop": "39",
      "twoDigitsBottom": "30"
    },
    {
      "id": "stock_india-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "370969",
      "fourDigits": "0969",
      "threeDigitsTop": "969",
      "twoDigitsTop": "69",
      "twoDigitsBottom": "21"
    },
    {
      "id": "stock_india-2026-10-19",
      "drawDate": "2026-10-19",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 19 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "385290",
      "fourDigits": "5290",
      "threeDigitsTop": "290",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "38"
    },
    {
      "id": "stock_india-2026-10-16",
      "drawDate": "2026-10-16",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 16 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "472927",
      "fourDigits": "2927",
      "threeDigitsTop": "927",
      "twoDigitsTop": "27",
      "twoDigitsBottom": "66"
    },
    {
      "id": "stock_india-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "431561",
      "fourDigits": "1561",
      "threeDigitsTop": "561",
      "twoDigitsTop": "61",
      "twoDigitsBottom": "72"
    },
    {
      "id": "stock_india-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "278189",
      "fourDigits": "8189",
      "threeDigitsTop": "189",
      "twoDigitsTop": "89",
      "twoDigitsBottom": "89"
    },
    {
      "id": "stock_india-2026-10-13",
      "drawDate": "2026-10-13",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 13 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "303378",
      "fourDigits": "3378",
      "threeDigitsTop": "378",
      "twoDigitsTop": "78",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_india-2026-10-12",
      "drawDate": "2026-10-12",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 12 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "192468",
      "fourDigits": "2468",
      "threeDigitsTop": "468",
      "twoDigitsTop": "68",
      "twoDigitsBottom": "65"
    },
    {
      "id": "stock_india-2026-10-09",
      "drawDate": "2026-10-09",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 9 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "247233",
      "fourDigits": "7233",
      "threeDigitsTop": "233",
      "twoDigitsTop": "33",
      "twoDigitsBottom": "09"
    },
    {
      "id": "stock_india-2026-10-08",
      "drawDate": "2026-10-08",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 8 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "159324",
      "fourDigits": "9324",
      "threeDigitsTop": "324",
      "twoDigitsTop": "24",
      "twoDigitsBottom": "46"
    },
    {
      "id": "stock_india-2026-10-07",
      "drawDate": "2026-10-07",
      "drawDateThai": "\u0E1E\u0E38\u0E18 7 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "263870",
      "fourDigits": "3870",
      "threeDigitsTop": "870",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "11"
    },
    {
      "id": "stock_india-2026-10-06",
      "drawDate": "2026-10-06",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 6 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "306781",
      "fourDigits": "6781",
      "threeDigitsTop": "781",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "34"
    },
    {
      "id": "stock_india-2026-10-05",
      "drawDate": "2026-10-05",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 5 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "238247",
      "fourDigits": "8247",
      "threeDigitsTop": "247",
      "twoDigitsTop": "47",
      "twoDigitsBottom": "77"
    },
    {
      "id": "stock_india-2026-10-01",
      "drawDate": "2026-10-01",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 1 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "190970",
      "fourDigits": "0970",
      "threeDigitsTop": "970",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "59"
    },
    {
      "id": "stock_india-2026-09-30",
      "drawDate": "2026-09-30",
      "drawDateThai": "\u0E1E\u0E38\u0E18 30 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "248029",
      "fourDigits": "8029",
      "threeDigitsTop": "029",
      "twoDigitsTop": "29",
      "twoDigitsBottom": "78"
    },
    {
      "id": "stock_india-2026-09-29",
      "drawDate": "2026-09-29",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 29 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "252907",
      "fourDigits": "2907",
      "threeDigitsTop": "907",
      "twoDigitsTop": "07",
      "twoDigitsBottom": "65"
    },
    {
      "id": "stock_india-2026-09-28",
      "drawDate": "2026-09-28",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 28 \u0E01\u0E31\u0E19\u0E22\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "277172",
      "fourDigits": "7172",
      "threeDigitsTop": "172",
      "twoDigitsTop": "72",
      "twoDigitsBottom": "02"
    }
  ],
  "stock_egypt": [
    {
      "id": "stock_egypt-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "076080",
      "fourDigits": "6080",
      "threeDigitsTop": "080",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "30"
    },
    {
      "id": "stock_egypt-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "080610",
      "fourDigits": "0610",
      "threeDigitsTop": "610",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_egypt-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "060930",
      "fourDigits": "0930",
      "threeDigitsTop": "930",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "30"
    },
    {
      "id": "stock_egypt-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "041400",
      "fourDigits": "1400",
      "threeDigitsTop": "400",
      "twoDigitsTop": "00",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_egypt-2026-12-20",
      "drawDate": "2026-12-20",
      "drawDateThai": "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C 20 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Sunday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C",
      "sixDigits": "030290",
      "fourDigits": "0290",
      "threeDigitsTop": "290",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_egypt-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "002940",
      "fourDigits": "2940",
      "threeDigitsTop": "940",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_egypt-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "900580",
      "fourDigits": "0580",
      "threeDigitsTop": "580",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_egypt-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "965150",
      "fourDigits": "5150",
      "threeDigitsTop": "150",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_egypt-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "966710",
      "fourDigits": "6710",
      "threeDigitsTop": "710",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_egypt-2026-12-13",
      "drawDate": "2026-12-13",
      "drawDateThai": "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C 13 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Sunday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C",
      "sixDigits": "011650",
      "fourDigits": "1650",
      "threeDigitsTop": "650",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_egypt-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "072520",
      "fourDigits": "2520",
      "threeDigitsTop": "520",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "30"
    },
    {
      "id": "stock_egypt-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "094750",
      "fourDigits": "4750",
      "threeDigitsTop": "750",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_egypt-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "123010",
      "fourDigits": "3010",
      "threeDigitsTop": "010",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_egypt-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "132530",
      "fourDigits": "2530",
      "threeDigitsTop": "530",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_egypt-2026-12-06",
      "drawDate": "2026-12-06",
      "drawDateThai": "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C 6 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Sunday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C",
      "sixDigits": "081080",
      "fourDigits": "1080",
      "threeDigitsTop": "080",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_egypt-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "090990",
      "fourDigits": "0990",
      "threeDigitsTop": "990",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_egypt-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "110850",
      "fourDigits": "0850",
      "threeDigitsTop": "850",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "00"
    },
    {
      "id": "stock_egypt-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "143950",
      "fourDigits": "3950",
      "threeDigitsTop": "950",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_egypt-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "115180",
      "fourDigits": "5180",
      "threeDigitsTop": "180",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_egypt-2026-11-29",
      "drawDate": "2026-11-29",
      "drawDateThai": "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C 29 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Sunday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C",
      "sixDigits": "074700",
      "fourDigits": "4700",
      "threeDigitsTop": "700",
      "twoDigitsTop": "00",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_egypt-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "031180",
      "fourDigits": "1180",
      "threeDigitsTop": "180",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_egypt-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "053870",
      "fourDigits": "3870",
      "threeDigitsTop": "870",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_egypt-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "088530",
      "fourDigits": "8530",
      "threeDigitsTop": "530",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "30"
    },
    {
      "id": "stock_egypt-2026-11-23",
      "drawDate": "2026-11-23",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "071200",
      "fourDigits": "1200",
      "threeDigitsTop": "200",
      "twoDigitsTop": "00",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_egypt-2026-11-22",
      "drawDate": "2026-11-22",
      "drawDateThai": "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C 22 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Sunday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C",
      "sixDigits": "998980",
      "fourDigits": "8980",
      "threeDigitsTop": "980",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_egypt-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "145800",
      "fourDigits": "5800",
      "threeDigitsTop": "800",
      "twoDigitsTop": "00",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_egypt-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "154480",
      "fourDigits": "4480",
      "threeDigitsTop": "480",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_egypt-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "168160",
      "fourDigits": "8160",
      "threeDigitsTop": "160",
      "twoDigitsTop": "60",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_egypt-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "219980",
      "fourDigits": "9980",
      "threeDigitsTop": "980",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_egypt-2026-11-15",
      "drawDate": "2026-11-15",
      "drawDateThai": "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C 15 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Sunday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C",
      "sixDigits": "218720",
      "fourDigits": "8720",
      "threeDigitsTop": "720",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_egypt-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "202340",
      "fourDigits": "2340",
      "threeDigitsTop": "340",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_egypt-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "250050",
      "fourDigits": "0050",
      "threeDigitsTop": "050",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "00"
    },
    {
      "id": "stock_egypt-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "248350",
      "fourDigits": "8350",
      "threeDigitsTop": "350",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_egypt-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "141490",
      "fourDigits": "1490",
      "threeDigitsTop": "490",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_egypt-2026-11-08",
      "drawDate": "2026-11-08",
      "drawDateThai": "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C 8 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Sunday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C",
      "sixDigits": "081210",
      "fourDigits": "1210",
      "threeDigitsTop": "210",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_egypt-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "115270",
      "fourDigits": "5270",
      "threeDigitsTop": "270",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_egypt-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "065020",
      "fourDigits": "5020",
      "threeDigitsTop": "020",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_egypt-2026-11-03",
      "drawDate": "2026-11-03",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 3 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "925570",
      "fourDigits": "5570",
      "threeDigitsTop": "570",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_egypt-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "840310",
      "fourDigits": "0310",
      "threeDigitsTop": "310",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_egypt-2026-11-01",
      "drawDate": "2026-11-01",
      "drawDateThai": "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C 1 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Sunday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C",
      "sixDigits": "874400",
      "fourDigits": "4400",
      "threeDigitsTop": "400",
      "twoDigitsTop": "00",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_egypt-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "959610",
      "fourDigits": "9610",
      "threeDigitsTop": "610",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_egypt-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "928120",
      "fourDigits": "8120",
      "threeDigitsTop": "120",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_egypt-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "010480",
      "fourDigits": "0480",
      "threeDigitsTop": "480",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_egypt-2026-10-26",
      "drawDate": "2026-10-26",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "841690",
      "fourDigits": "1690",
      "threeDigitsTop": "690",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_egypt-2026-10-25",
      "drawDate": "2026-10-25",
      "drawDateThai": "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C 25 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Sunday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C",
      "sixDigits": "923430",
      "fourDigits": "3430",
      "threeDigitsTop": "430",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "00"
    },
    {
      "id": "stock_egypt-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "105230",
      "fourDigits": "5230",
      "threeDigitsTop": "230",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_egypt-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "285490",
      "fourDigits": "5490",
      "threeDigitsTop": "490",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_egypt-2026-10-20",
      "drawDate": "2026-10-20",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 20 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "208900",
      "fourDigits": "8900",
      "threeDigitsTop": "900",
      "twoDigitsTop": "00",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_egypt-2026-10-19",
      "drawDate": "2026-10-19",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 19 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "109880",
      "fourDigits": "9880",
      "threeDigitsTop": "880",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_egypt-2026-10-18",
      "drawDate": "2026-10-18",
      "drawDateThai": "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C 18 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Sunday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C",
      "sixDigits": "089620",
      "fourDigits": "9620",
      "threeDigitsTop": "620",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_egypt-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "227330",
      "fourDigits": "7330",
      "threeDigitsTop": "330",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_egypt-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "149280",
      "fourDigits": "9280",
      "threeDigitsTop": "280",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_egypt-2026-10-13",
      "drawDate": "2026-10-13",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 13 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "126530",
      "fourDigits": "6530",
      "threeDigitsTop": "530",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_egypt-2026-10-12",
      "drawDate": "2026-10-12",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 12 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "161390",
      "fourDigits": "1390",
      "threeDigitsTop": "390",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_egypt-2026-10-11",
      "drawDate": "2026-10-11",
      "drawDateThai": "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C 11 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Sunday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C",
      "sixDigits": "220670",
      "fourDigits": "0670",
      "threeDigitsTop": "670",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_egypt-2026-10-07",
      "drawDate": "2026-10-07",
      "drawDateThai": "\u0E1E\u0E38\u0E18 7 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "326520",
      "fourDigits": "6520",
      "threeDigitsTop": "520",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_egypt-2026-10-06",
      "drawDate": "2026-10-06",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 6 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "329810",
      "fourDigits": "9810",
      "threeDigitsTop": "810",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "30"
    },
    {
      "id": "stock_egypt-2026-10-05",
      "drawDate": "2026-10-05",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 5 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "355340",
      "fourDigits": "5340",
      "threeDigitsTop": "340",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "70"
    }
  ],
  "stock_russia": [
    {
      "id": "stock_russia-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "218147",
      "fourDigits": "8147",
      "threeDigitsTop": "147",
      "twoDigitsTop": "47",
      "twoDigitsBottom": "01"
    },
    {
      "id": "stock_russia-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "219248",
      "fourDigits": "9248",
      "threeDigitsTop": "248",
      "twoDigitsTop": "48",
      "twoDigitsBottom": "06"
    },
    {
      "id": "stock_russia-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "216342",
      "fourDigits": "6342",
      "threeDigitsTop": "342",
      "twoDigitsTop": "42",
      "twoDigitsBottom": "68"
    },
    {
      "id": "stock_russia-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "212774",
      "fourDigits": "2774",
      "threeDigitsTop": "774",
      "twoDigitsTop": "74",
      "twoDigitsBottom": "30"
    },
    {
      "id": "stock_russia-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "217604",
      "fourDigits": "7604",
      "threeDigitsTop": "604",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "04"
    },
    {
      "id": "stock_russia-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "219608",
      "fourDigits": "9608",
      "threeDigitsTop": "608",
      "twoDigitsTop": "08",
      "twoDigitsBottom": "74"
    },
    {
      "id": "stock_russia-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "222782",
      "fourDigits": "2782",
      "threeDigitsTop": "782",
      "twoDigitsTop": "82",
      "twoDigitsBottom": "65"
    },
    {
      "id": "stock_russia-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "222017",
      "fourDigits": "2017",
      "threeDigitsTop": "017",
      "twoDigitsTop": "17",
      "twoDigitsBottom": "28"
    },
    {
      "id": "stock_russia-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "222545",
      "fourDigits": "2545",
      "threeDigitsTop": "545",
      "twoDigitsTop": "45",
      "twoDigitsBottom": "73"
    },
    {
      "id": "stock_russia-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "221972",
      "fourDigits": "1972",
      "threeDigitsTop": "972",
      "twoDigitsTop": "72",
      "twoDigitsBottom": "55"
    },
    {
      "id": "stock_russia-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "224327",
      "fourDigits": "4327",
      "threeDigitsTop": "327",
      "twoDigitsTop": "27",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_russia-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "223677",
      "fourDigits": "3677",
      "threeDigitsTop": "677",
      "twoDigitsTop": "77",
      "twoDigitsBottom": "07"
    },
    {
      "id": "stock_russia-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "224984",
      "fourDigits": "4984",
      "threeDigitsTop": "984",
      "twoDigitsTop": "84",
      "twoDigitsBottom": "95"
    },
    {
      "id": "stock_russia-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "224889",
      "fourDigits": "4889",
      "threeDigitsTop": "889",
      "twoDigitsTop": "89",
      "twoDigitsBottom": "92"
    },
    {
      "id": "stock_russia-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "226981",
      "fourDigits": "6981",
      "threeDigitsTop": "981",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "23"
    },
    {
      "id": "stock_russia-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "230304",
      "fourDigits": "0304",
      "threeDigitsTop": "304",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "23"
    },
    {
      "id": "stock_russia-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "229481",
      "fourDigits": "9481",
      "threeDigitsTop": "481",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "39"
    },
    {
      "id": "stock_russia-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "229720",
      "fourDigits": "9720",
      "threeDigitsTop": "720",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "61"
    },
    {
      "id": "stock_russia-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "233881",
      "fourDigits": "3881",
      "threeDigitsTop": "881",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "12"
    },
    {
      "id": "stock_russia-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "236493",
      "fourDigits": "6493",
      "threeDigitsTop": "493",
      "twoDigitsTop": "93",
      "twoDigitsBottom": "17"
    },
    {
      "id": "stock_russia-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "233176",
      "fourDigits": "3176",
      "threeDigitsTop": "176",
      "twoDigitsTop": "76",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_russia-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "235686",
      "fourDigits": "5686",
      "threeDigitsTop": "686",
      "twoDigitsTop": "86",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_russia-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "233376",
      "fourDigits": "3376",
      "threeDigitsTop": "376",
      "twoDigitsTop": "76",
      "twoDigitsBottom": "22"
    },
    {
      "id": "stock_russia-2026-11-23",
      "drawDate": "2026-11-23",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "238198",
      "fourDigits": "8198",
      "threeDigitsTop": "198",
      "twoDigitsTop": "98",
      "twoDigitsBottom": "58"
    },
    {
      "id": "stock_russia-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "235440",
      "fourDigits": "5440",
      "threeDigitsTop": "440",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "03"
    },
    {
      "id": "stock_russia-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "241943",
      "fourDigits": "1943",
      "threeDigitsTop": "943",
      "twoDigitsTop": "43",
      "twoDigitsBottom": "38"
    },
    {
      "id": "stock_russia-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "247081",
      "fourDigits": "7081",
      "threeDigitsTop": "081",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "05"
    },
    {
      "id": "stock_russia-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "249586",
      "fourDigits": "9586",
      "threeDigitsTop": "586",
      "twoDigitsTop": "86",
      "twoDigitsBottom": "16"
    },
    {
      "id": "stock_russia-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "247570",
      "fourDigits": "7570",
      "threeDigitsTop": "570",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_russia-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "251110",
      "fourDigits": "1110",
      "threeDigitsTop": "110",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "15"
    },
    {
      "id": "stock_russia-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "250595",
      "fourDigits": "0595",
      "threeDigitsTop": "595",
      "twoDigitsTop": "95",
      "twoDigitsBottom": "18"
    },
    {
      "id": "stock_russia-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "249477",
      "fourDigits": "9477",
      "threeDigitsTop": "477",
      "twoDigitsTop": "77",
      "twoDigitsBottom": "17"
    },
    {
      "id": "stock_russia-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "244560",
      "fourDigits": "4560",
      "threeDigitsTop": "560",
      "twoDigitsTop": "60",
      "twoDigitsBottom": "47"
    },
    {
      "id": "stock_russia-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "247007",
      "fourDigits": "7007",
      "threeDigitsTop": "007",
      "twoDigitsTop": "07",
      "twoDigitsBottom": "63"
    },
    {
      "id": "stock_russia-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "247670",
      "fourDigits": "7670",
      "threeDigitsTop": "670",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "24"
    },
    {
      "id": "stock_russia-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "245846",
      "fourDigits": "5846",
      "threeDigitsTop": "846",
      "twoDigitsTop": "46",
      "twoDigitsBottom": "82"
    },
    {
      "id": "stock_russia-2026-11-03",
      "drawDate": "2026-11-03",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 3 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "244664",
      "fourDigits": "4664",
      "threeDigitsTop": "664",
      "twoDigitsTop": "64",
      "twoDigitsBottom": "89"
    },
    {
      "id": "stock_russia-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "245953",
      "fourDigits": "5953",
      "threeDigitsTop": "953",
      "twoDigitsTop": "53",
      "twoDigitsBottom": "73"
    }
  ],
  "stock_germany": [
    {
      "id": "stock_germany-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "630562",
      "fourDigits": "0562",
      "threeDigitsTop": "562",
      "twoDigitsTop": "62",
      "twoDigitsBottom": "69"
    },
    {
      "id": "stock_germany-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "593993",
      "fourDigits": "3993",
      "threeDigitsTop": "993",
      "twoDigitsTop": "93",
      "twoDigitsBottom": "96"
    },
    {
      "id": "stock_germany-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "578697",
      "fourDigits": "8697",
      "threeDigitsTop": "697",
      "twoDigitsTop": "97",
      "twoDigitsBottom": "09"
    },
    {
      "id": "stock_germany-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "546488",
      "fourDigits": "6488",
      "threeDigitsTop": "488",
      "twoDigitsTop": "88",
      "twoDigitsBottom": "37"
    },
    {
      "id": "stock_germany-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "517551",
      "fourDigits": "7551",
      "threeDigitsTop": "551",
      "twoDigitsTop": "51",
      "twoDigitsBottom": "14"
    },
    {
      "id": "stock_germany-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "482337",
      "fourDigits": "2337",
      "threeDigitsTop": "337",
      "twoDigitsTop": "37",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_germany-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "514177",
      "fourDigits": "4177",
      "threeDigitsTop": "177",
      "twoDigitsTop": "77",
      "twoDigitsBottom": "55"
    },
    {
      "id": "stock_germany-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "535832",
      "fourDigits": "5832",
      "threeDigitsTop": "832",
      "twoDigitsTop": "32",
      "twoDigitsBottom": "72"
    },
    {
      "id": "stock_germany-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "531560",
      "fourDigits": "1560",
      "threeDigitsTop": "560",
      "twoDigitsTop": "60",
      "twoDigitsBottom": "45"
    },
    {
      "id": "stock_germany-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "560505",
      "fourDigits": "0505",
      "threeDigitsTop": "505",
      "twoDigitsTop": "05",
      "twoDigitsBottom": "21"
    },
    {
      "id": "stock_germany-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "597526",
      "fourDigits": "7526",
      "threeDigitsTop": "526",
      "twoDigitsTop": "26",
      "twoDigitsBottom": "27"
    },
    {
      "id": "stock_germany-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "575899",
      "fourDigits": "5899",
      "threeDigitsTop": "899",
      "twoDigitsTop": "99",
      "twoDigitsBottom": "37"
    },
    {
      "id": "stock_germany-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "579936",
      "fourDigits": "9936",
      "threeDigitsTop": "936",
      "twoDigitsTop": "36",
      "twoDigitsBottom": "69"
    },
    {
      "id": "stock_germany-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "591705",
      "fourDigits": "1705",
      "threeDigitsTop": "705",
      "twoDigitsTop": "05",
      "twoDigitsBottom": "37"
    },
    {
      "id": "stock_germany-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "581268",
      "fourDigits": "1268",
      "threeDigitsTop": "268",
      "twoDigitsTop": "68",
      "twoDigitsBottom": "44"
    },
    {
      "id": "stock_germany-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "580124",
      "fourDigits": "0124",
      "threeDigitsTop": "124",
      "twoDigitsTop": "24",
      "twoDigitsBottom": "44"
    },
    {
      "id": "stock_germany-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "555880",
      "fourDigits": "5880",
      "threeDigitsTop": "880",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "12"
    },
    {
      "id": "stock_germany-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "537368",
      "fourDigits": "7368",
      "threeDigitsTop": "368",
      "twoDigitsTop": "68",
      "twoDigitsBottom": "56"
    },
    {
      "id": "stock_germany-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "544124",
      "fourDigits": "4124",
      "threeDigitsTop": "124",
      "twoDigitsTop": "24",
      "twoDigitsBottom": "72"
    },
    {
      "id": "stock_germany-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "521552",
      "fourDigits": "1552",
      "threeDigitsTop": "552",
      "twoDigitsTop": "52",
      "twoDigitsBottom": "39"
    },
    {
      "id": "stock_germany-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "470213",
      "fourDigits": "0213",
      "threeDigitsTop": "213",
      "twoDigitsTop": "13",
      "twoDigitsBottom": "68"
    },
    {
      "id": "stock_germany-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "501781",
      "fourDigits": "1781",
      "threeDigitsTop": "781",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "46"
    },
    {
      "id": "stock_germany-2026-11-23",
      "drawDate": "2026-11-23",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "533727",
      "fourDigits": "3727",
      "threeDigitsTop": "727",
      "twoDigitsTop": "27",
      "twoDigitsBottom": "49"
    },
    {
      "id": "stock_germany-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "480278",
      "fourDigits": "0278",
      "threeDigitsTop": "278",
      "twoDigitsTop": "78",
      "twoDigitsBottom": "03"
    },
    {
      "id": "stock_germany-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "546381",
      "fourDigits": "6381",
      "threeDigitsTop": "381",
      "twoDigitsTop": "81",
      "twoDigitsBottom": "43"
    },
    {
      "id": "stock_germany-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "573624",
      "fourDigits": "3624",
      "threeDigitsTop": "624",
      "twoDigitsTop": "24",
      "twoDigitsBottom": "13"
    },
    {
      "id": "stock_germany-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "604537",
      "fourDigits": "4537",
      "threeDigitsTop": "537",
      "twoDigitsTop": "37",
      "twoDigitsBottom": "27"
    },
    {
      "id": "stock_germany-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "659864",
      "fourDigits": "9864",
      "threeDigitsTop": "864",
      "twoDigitsTop": "64",
      "twoDigitsBottom": "31"
    },
    {
      "id": "stock_germany-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "674995",
      "fourDigits": "4995",
      "threeDigitsTop": "995",
      "twoDigitsTop": "95",
      "twoDigitsBottom": "93"
    },
    {
      "id": "stock_germany-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "677188",
      "fourDigits": "7188",
      "threeDigitsTop": "188",
      "twoDigitsTop": "88",
      "twoDigitsBottom": "11"
    },
    {
      "id": "stock_germany-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "666277",
      "fourDigits": "6277",
      "threeDigitsTop": "277",
      "twoDigitsTop": "77",
      "twoDigitsBottom": "32"
    },
    {
      "id": "stock_germany-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "634745",
      "fourDigits": "4745",
      "threeDigitsTop": "745",
      "twoDigitsTop": "45",
      "twoDigitsBottom": "26"
    },
    {
      "id": "stock_germany-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "626719",
      "fourDigits": "6719",
      "threeDigitsTop": "719",
      "twoDigitsTop": "19",
      "twoDigitsBottom": "83"
    },
    {
      "id": "stock_germany-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "582036",
      "fourDigits": "2036",
      "threeDigitsTop": "036",
      "twoDigitsTop": "36",
      "twoDigitsBottom": "65"
    },
    {
      "id": "stock_germany-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "632501",
      "fourDigits": "2501",
      "threeDigitsTop": "501",
      "twoDigitsTop": "01",
      "twoDigitsBottom": "66"
    },
    {
      "id": "stock_germany-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "643767",
      "fourDigits": "3767",
      "threeDigitsTop": "767",
      "twoDigitsTop": "67",
      "twoDigitsBottom": "05"
    },
    {
      "id": "stock_germany-2026-11-03",
      "drawDate": "2026-11-03",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 3 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "586462",
      "fourDigits": "6462",
      "threeDigitsTop": "462",
      "twoDigitsTop": "62",
      "twoDigitsBottom": "47"
    },
    {
      "id": "stock_germany-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "598109",
      "fourDigits": "8109",
      "threeDigitsTop": "109",
      "twoDigitsTop": "09",
      "twoDigitsBottom": "88"
    },
    {
      "id": "stock_germany-2026-10-30",
      "drawDate": "2026-10-30",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "581821",
      "fourDigits": "1821",
      "threeDigitsTop": "821",
      "twoDigitsTop": "21",
      "twoDigitsBottom": "47"
    },
    {
      "id": "stock_germany-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "603968",
      "fourDigits": "3968",
      "threeDigitsTop": "968",
      "twoDigitsTop": "68",
      "twoDigitsBottom": "66"
    },
    {
      "id": "stock_germany-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "570402",
      "fourDigits": "0402",
      "threeDigitsTop": "402",
      "twoDigitsTop": "02",
      "twoDigitsBottom": "25"
    },
    {
      "id": "stock_germany-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "559077",
      "fourDigits": "9077",
      "threeDigitsTop": "077",
      "twoDigitsTop": "77",
      "twoDigitsBottom": "93"
    },
    {
      "id": "stock_germany-2026-10-26",
      "drawDate": "2026-10-26",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "541084",
      "fourDigits": "1084",
      "threeDigitsTop": "084",
      "twoDigitsTop": "84",
      "twoDigitsBottom": "19"
    },
    {
      "id": "stock_germany-2026-10-23",
      "drawDate": "2026-10-23",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 23 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "518165",
      "fourDigits": "8165",
      "threeDigitsTop": "165",
      "twoDigitsTop": "65",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_germany-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "537175",
      "fourDigits": "7175",
      "threeDigitsTop": "175",
      "twoDigitsTop": "75",
      "twoDigitsBottom": "29"
    },
    {
      "id": "stock_germany-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "564504",
      "fourDigits": "4504",
      "threeDigitsTop": "504",
      "twoDigitsTop": "04",
      "twoDigitsBottom": "62"
    },
    {
      "id": "stock_germany-2026-10-20",
      "drawDate": "2026-10-20",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 20 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "530442",
      "fourDigits": "0442",
      "threeDigitsTop": "442",
      "twoDigitsTop": "42",
      "twoDigitsBottom": "35"
    },
    {
      "id": "stock_germany-2026-10-19",
      "drawDate": "2026-10-19",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 19 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "531977",
      "fourDigits": "1977",
      "threeDigitsTop": "977",
      "twoDigitsTop": "77",
      "twoDigitsBottom": "84"
    },
    {
      "id": "stock_germany-2026-10-16",
      "drawDate": "2026-10-16",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 16 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "562261",
      "fourDigits": "2261",
      "threeDigitsTop": "261",
      "twoDigitsTop": "61",
      "twoDigitsBottom": "99"
    },
    {
      "id": "stock_germany-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "538262",
      "fourDigits": "8262",
      "threeDigitsTop": "262",
      "twoDigitsTop": "62",
      "twoDigitsBottom": "01"
    },
    {
      "id": "stock_germany-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "529861",
      "fourDigits": "9861",
      "threeDigitsTop": "861",
      "twoDigitsTop": "61",
      "twoDigitsBottom": "71"
    },
    {
      "id": "stock_germany-2026-10-13",
      "drawDate": "2026-10-13",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 13 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "525990",
      "fourDigits": "5990",
      "threeDigitsTop": "990",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "78"
    },
    {
      "id": "stock_germany-2026-10-12",
      "drawDate": "2026-10-12",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 12 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "527768",
      "fourDigits": "7768",
      "threeDigitsTop": "768",
      "twoDigitsTop": "68",
      "twoDigitsBottom": "41"
    },
    {
      "id": "stock_germany-2026-10-09",
      "drawDate": "2026-10-09",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 9 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "508727",
      "fourDigits": "8727",
      "threeDigitsTop": "727",
      "twoDigitsTop": "27",
      "twoDigitsBottom": "30"
    },
    {
      "id": "stock_germany-2026-10-08",
      "drawDate": "2026-10-08",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 8 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "480697",
      "fourDigits": "0697",
      "threeDigitsTop": "697",
      "twoDigitsTop": "97",
      "twoDigitsBottom": "39"
    },
    {
      "id": "stock_germany-2026-10-07",
      "drawDate": "2026-10-07",
      "drawDateThai": "\u0E1E\u0E38\u0E18 7 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "510436",
      "fourDigits": "0436",
      "threeDigitsTop": "436",
      "twoDigitsTop": "36",
      "twoDigitsBottom": "83"
    },
    {
      "id": "stock_germany-2026-10-06",
      "drawDate": "2026-10-06",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 6 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "544919",
      "fourDigits": "4919",
      "threeDigitsTop": "919",
      "twoDigitsTop": "19",
      "twoDigitsBottom": "98"
    },
    {
      "id": "stock_germany-2026-10-05",
      "drawDate": "2026-10-05",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 5 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "525421",
      "fourDigits": "5421",
      "threeDigitsTop": "421",
      "twoDigitsTop": "21",
      "twoDigitsBottom": "01"
    },
    {
      "id": "stock_germany-2026-10-02",
      "drawDate": "2026-10-02",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 2 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "523120",
      "fourDigits": "3120",
      "threeDigitsTop": "120",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "85"
    },
    {
      "id": "stock_germany-2026-10-01",
      "drawDate": "2026-10-01",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 1 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "493935",
      "fourDigits": "3935",
      "threeDigitsTop": "935",
      "twoDigitsTop": "35",
      "twoDigitsBottom": "84"
    }
  ],
  "stock_uk": [
    {
      "id": "stock_uk-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "093800",
      "fourDigits": "3800",
      "threeDigitsTop": "800",
      "twoDigitsTop": "00",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_uk-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "090740",
      "fourDigits": "0740",
      "threeDigitsTop": "740",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "10"
    },
    {
      "id": "stock_uk-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "080230",
      "fourDigits": "0230",
      "threeDigitsTop": "230",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_uk-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "075350",
      "fourDigits": "5350",
      "threeDigitsTop": "350",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_uk-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "068480",
      "fourDigits": "8480",
      "threeDigitsTop": "480",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_uk-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "059630",
      "fourDigits": "9630",
      "threeDigitsTop": "630",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_uk-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "049660",
      "fourDigits": "9660",
      "threeDigitsTop": "660",
      "twoDigitsTop": "60",
      "twoDigitsBottom": "30"
    },
    {
      "id": "stock_uk-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "060490",
      "fourDigits": "0490",
      "threeDigitsTop": "490",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_uk-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "075770",
      "fourDigits": "5770",
      "threeDigitsTop": "770",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_uk-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "079090",
      "fourDigits": "9090",
      "threeDigitsTop": "090",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_uk-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "087730",
      "fourDigits": "7730",
      "threeDigitsTop": "730",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_uk-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "097820",
      "fourDigits": "7820",
      "threeDigitsTop": "820",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_uk-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "095170",
      "fourDigits": "5170",
      "threeDigitsTop": "170",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_uk-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "097690",
      "fourDigits": "7690",
      "threeDigitsTop": "690",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_uk-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "097630",
      "fourDigits": "7630",
      "threeDigitsTop": "630",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_uk-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "092650",
      "fourDigits": "2650",
      "threeDigitsTop": "650",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_uk-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "092410",
      "fourDigits": "2410",
      "threeDigitsTop": "410",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_uk-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "078540",
      "fourDigits": "8540",
      "threeDigitsTop": "540",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_uk-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "069520",
      "fourDigits": "9520",
      "threeDigitsTop": "520",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_uk-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "069880",
      "fourDigits": "9880",
      "threeDigitsTop": "880",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_uk-2026-11-26",
      "drawDate": "2026-11-26",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 26 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "060930",
      "fourDigits": "0930",
      "threeDigitsTop": "930",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_uk-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "042690",
      "fourDigits": "2690",
      "threeDigitsTop": "690",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_uk-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "046710",
      "fourDigits": "6710",
      "threeDigitsTop": "710",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_uk-2026-11-23",
      "drawDate": "2026-11-23",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "048080",
      "fourDigits": "8080",
      "threeDigitsTop": "080",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_uk-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "034630",
      "fourDigits": "4630",
      "threeDigitsTop": "630",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_uk-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "045270",
      "fourDigits": "5270",
      "threeDigitsTop": "270",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_uk-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "055120",
      "fourDigits": "5120",
      "threeDigitsTop": "120",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_uk-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "068990",
      "fourDigits": "8990",
      "threeDigitsTop": "990",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_uk-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "088160",
      "fourDigits": "8160",
      "threeDigitsTop": "160",
      "twoDigitsTop": "60",
      "twoDigitsBottom": "00"
    },
    {
      "id": "stock_uk-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "090260",
      "fourDigits": "0260",
      "threeDigitsTop": "260",
      "twoDigitsTop": "60",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_uk-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "086310",
      "fourDigits": "6310",
      "threeDigitsTop": "310",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_uk-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "083550",
      "fourDigits": "3550",
      "threeDigitsTop": "550",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_uk-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "075160",
      "fourDigits": "5160",
      "threeDigitsTop": "160",
      "twoDigitsTop": "60",
      "twoDigitsBottom": "30"
    },
    {
      "id": "stock_uk-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "078290",
      "fourDigits": "8290",
      "threeDigitsTop": "290",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "00"
    },
    {
      "id": "stock_uk-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "067390",
      "fourDigits": "7390",
      "threeDigitsTop": "390",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_uk-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "078270",
      "fourDigits": "8270",
      "threeDigitsTop": "270",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_uk-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "082920",
      "fourDigits": "2920",
      "threeDigitsTop": "920",
      "twoDigitsTop": "20",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_uk-2026-11-03",
      "drawDate": "2026-11-03",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 3 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "063840",
      "fourDigits": "3840",
      "threeDigitsTop": "840",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_uk-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "076130",
      "fourDigits": "6130",
      "threeDigitsTop": "130",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_uk-2026-10-30",
      "drawDate": "2026-10-30",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "072980",
      "fourDigits": "2980",
      "threeDigitsTop": "980",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_uk-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "072210",
      "fourDigits": "2210",
      "threeDigitsTop": "210",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_uk-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "069450",
      "fourDigits": "9450",
      "threeDigitsTop": "450",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "00"
    },
    {
      "id": "stock_uk-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "068650",
      "fourDigits": "8650",
      "threeDigitsTop": "650",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_uk-2026-10-26",
      "drawDate": "2026-10-26",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "076730",
      "fourDigits": "6730",
      "threeDigitsTop": "730",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_uk-2026-10-23",
      "drawDate": "2026-10-23",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 23 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "069040",
      "fourDigits": "9040",
      "threeDigitsTop": "040",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_uk-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "072500",
      "fourDigits": "2500",
      "threeDigitsTop": "500",
      "twoDigitsTop": "00",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_uk-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "075290",
      "fourDigits": "5290",
      "threeDigitsTop": "290",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_uk-2026-10-20",
      "drawDate": "2026-10-20",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 20 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "073300",
      "fourDigits": "3300",
      "threeDigitsTop": "300",
      "twoDigitsTop": "00",
      "twoDigitsBottom": "70"
    },
    {
      "id": "stock_uk-2026-10-19",
      "drawDate": "2026-10-19",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 19 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "076470",
      "fourDigits": "6470",
      "threeDigitsTop": "470",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_uk-2026-10-16",
      "drawDate": "2026-10-16",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 16 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "088190",
      "fourDigits": "8190",
      "threeDigitsTop": "190",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_uk-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "084040",
      "fourDigits": "4040",
      "threeDigitsTop": "040",
      "twoDigitsTop": "40",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_uk-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "072490",
      "fourDigits": "2490",
      "threeDigitsTop": "490",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_uk-2026-10-13",
      "drawDate": "2026-10-13",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 13 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "065030",
      "fourDigits": "5030",
      "threeDigitsTop": "030",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "00"
    },
    {
      "id": "stock_uk-2026-10-12",
      "drawDate": "2026-10-12",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 12 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "065630",
      "fourDigits": "5630",
      "threeDigitsTop": "630",
      "twoDigitsTop": "30",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_uk-2026-10-09",
      "drawDate": "2026-10-09",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 9 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "055210",
      "fourDigits": "5210",
      "threeDigitsTop": "210",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "50"
    },
    {
      "id": "stock_uk-2026-10-08",
      "drawDate": "2026-10-08",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 8 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "044160",
      "fourDigits": "4160",
      "threeDigitsTop": "160",
      "twoDigitsTop": "60",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_uk-2026-10-07",
      "drawDate": "2026-10-07",
      "drawDateThai": "\u0E1E\u0E38\u0E18 7 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "045850",
      "fourDigits": "5850",
      "threeDigitsTop": "850",
      "twoDigitsTop": "50",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_uk-2026-10-06",
      "drawDate": "2026-10-06",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 6 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "054170",
      "fourDigits": "4170",
      "threeDigitsTop": "170",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "80"
    },
    {
      "id": "stock_uk-2026-10-05",
      "drawDate": "2026-10-05",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 5 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "049790",
      "fourDigits": "9790",
      "threeDigitsTop": "790",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "90"
    },
    {
      "id": "stock_uk-2026-10-02",
      "drawDate": "2026-10-02",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 2 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "046200",
      "fourDigits": "6200",
      "threeDigitsTop": "200",
      "twoDigitsTop": "00",
      "twoDigitsBottom": "70"
    }
  ],
  "stock_dowjones": [
    {
      "id": "stock_dowjones-2026-12-24",
      "drawDate": "2026-12-24",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 24 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "053910",
      "fourDigits": "3910",
      "threeDigitsTop": "910",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "64"
    },
    {
      "id": "stock_dowjones-2026-12-23",
      "drawDate": "2026-12-23",
      "drawDateThai": "\u0E1E\u0E38\u0E18 23 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "010646",
      "fourDigits": "0646",
      "threeDigitsTop": "646",
      "twoDigitsTop": "46",
      "twoDigitsBottom": "23"
    },
    {
      "id": "stock_dowjones-2026-12-22",
      "drawDate": "2026-12-22",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 22 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "978123",
      "fourDigits": "8123",
      "threeDigitsTop": "123",
      "twoDigitsTop": "23",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_dowjones-2026-12-21",
      "drawDate": "2026-12-21",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 21 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "979983",
      "fourDigits": "9983",
      "threeDigitsTop": "983",
      "twoDigitsTop": "83",
      "twoDigitsBottom": "20"
    },
    {
      "id": "stock_dowjones-2026-12-18",
      "drawDate": "2026-12-18",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 18 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "957463",
      "fourDigits": "7463",
      "threeDigitsTop": "463",
      "twoDigitsTop": "63",
      "twoDigitsBottom": "84"
    },
    {
      "id": "stock_dowjones-2026-12-17",
      "drawDate": "2026-12-17",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 17 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "897379",
      "fourDigits": "7379",
      "threeDigitsTop": "379",
      "twoDigitsTop": "79",
      "twoDigitsBottom": "37"
    },
    {
      "id": "stock_dowjones-2026-12-16",
      "drawDate": "2026-12-16",
      "drawDateThai": "\u0E1E\u0E38\u0E18 16 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "791642",
      "fourDigits": "1642",
      "threeDigitsTop": "642",
      "twoDigitsTop": "42",
      "twoDigitsBottom": "91"
    },
    {
      "id": "stock_dowjones-2026-12-15",
      "drawDate": "2026-12-15",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 15 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "771351",
      "fourDigits": "1351",
      "threeDigitsTop": "351",
      "twoDigitsTop": "51",
      "twoDigitsBottom": "04"
    },
    {
      "id": "stock_dowjones-2026-12-14",
      "drawDate": "2026-12-14",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 14 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "849955",
      "fourDigits": "9955",
      "threeDigitsTop": "955",
      "twoDigitsTop": "55",
      "twoDigitsBottom": "33"
    },
    {
      "id": "stock_dowjones-2026-12-11",
      "drawDate": "2026-12-11",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 11 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "899388",
      "fourDigits": "9388",
      "threeDigitsTop": "388",
      "twoDigitsTop": "88",
      "twoDigitsBottom": "71"
    },
    {
      "id": "stock_dowjones-2026-12-10",
      "drawDate": "2026-12-10",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 10 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "914859",
      "fourDigits": "4859",
      "threeDigitsTop": "859",
      "twoDigitsTop": "59",
      "twoDigitsBottom": "58"
    },
    {
      "id": "stock_dowjones-2026-12-09",
      "drawDate": "2026-12-09",
      "drawDateThai": "\u0E1E\u0E38\u0E18 9 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "073517",
      "fourDigits": "3517",
      "threeDigitsTop": "517",
      "twoDigitsTop": "17",
      "twoDigitsBottom": "63"
    },
    {
      "id": "stock_dowjones-2026-12-08",
      "drawDate": "2026-12-08",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 8 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "073880",
      "fourDigits": "3880",
      "threeDigitsTop": "880",
      "twoDigitsTop": "80",
      "twoDigitsBottom": "19"
    },
    {
      "id": "stock_dowjones-2026-12-07",
      "drawDate": "2026-12-07",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 7 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "042061",
      "fourDigits": "2061",
      "threeDigitsTop": "061",
      "twoDigitsTop": "61",
      "twoDigitsBottom": "18"
    },
    {
      "id": "stock_dowjones-2026-12-04",
      "drawDate": "2026-12-04",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 4 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "076079",
      "fourDigits": "6079",
      "threeDigitsTop": "079",
      "twoDigitsTop": "79",
      "twoDigitsBottom": "08"
    },
    {
      "id": "stock_dowjones-2026-12-03",
      "drawDate": "2026-12-03",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 3 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "115687",
      "fourDigits": "5687",
      "threeDigitsTop": "687",
      "twoDigitsTop": "87",
      "twoDigitsBottom": "45"
    },
    {
      "id": "stock_dowjones-2026-12-02",
      "drawDate": "2026-12-02",
      "drawDateThai": "\u0E1E\u0E38\u0E18 2 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "125732",
      "fourDigits": "5732",
      "threeDigitsTop": "732",
      "twoDigitsTop": "32",
      "twoDigitsBottom": "99"
    },
    {
      "id": "stock_dowjones-2026-12-01",
      "drawDate": "2026-12-01",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 1 \u0E18\u0E31\u0E19\u0E27\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "093533",
      "fourDigits": "3533",
      "threeDigitsTop": "533",
      "twoDigitsTop": "33",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_dowjones-2026-11-30",
      "drawDate": "2026-11-30",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 30 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "082373",
      "fourDigits": "2373",
      "threeDigitsTop": "373",
      "twoDigitsTop": "73",
      "twoDigitsBottom": "79"
    },
    {
      "id": "stock_dowjones-2026-11-27",
      "drawDate": "2026-11-27",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 27 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "077494",
      "fourDigits": "7494",
      "threeDigitsTop": "494",
      "twoDigitsTop": "94",
      "twoDigitsBottom": "99"
    },
    {
      "id": "stock_dowjones-2026-11-25",
      "drawDate": "2026-11-25",
      "drawDateThai": "\u0E1E\u0E38\u0E18 25 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "018295",
      "fourDigits": "8295",
      "threeDigitsTop": "295",
      "twoDigitsTop": "95",
      "twoDigitsBottom": "25"
    },
    {
      "id": "stock_dowjones-2026-11-24",
      "drawDate": "2026-11-24",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 24 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "001870",
      "fourDigits": "1870",
      "threeDigitsTop": "870",
      "twoDigitsTop": "70",
      "twoDigitsBottom": "39"
    },
    {
      "id": "stock_dowjones-2026-11-23",
      "drawDate": "2026-11-23",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 23 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "959531",
      "fourDigits": "9531",
      "threeDigitsTop": "531",
      "twoDigitsTop": "31",
      "twoDigitsBottom": "98"
    },
    {
      "id": "stock_dowjones-2026-11-20",
      "drawDate": "2026-11-20",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 20 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "814733",
      "fourDigits": "4733",
      "threeDigitsTop": "733",
      "twoDigitsTop": "33",
      "twoDigitsBottom": "73"
    },
    {
      "id": "stock_dowjones-2026-11-19",
      "drawDate": "2026-11-19",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 19 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "909706",
      "fourDigits": "9706",
      "threeDigitsTop": "706",
      "twoDigitsTop": "06",
      "twoDigitsBottom": "11"
    },
    {
      "id": "stock_dowjones-2026-11-18",
      "drawDate": "2026-11-18",
      "drawDateThai": "\u0E1E\u0E38\u0E18 18 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "019817",
      "fourDigits": "9817",
      "threeDigitsTop": "817",
      "twoDigitsTop": "17",
      "twoDigitsBottom": "25"
    },
    {
      "id": "stock_dowjones-2026-11-17",
      "drawDate": "2026-11-17",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 17 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "075942",
      "fourDigits": "5942",
      "threeDigitsTop": "942",
      "twoDigitsTop": "42",
      "twoDigitsBottom": "75"
    },
    {
      "id": "stock_dowjones-2026-11-16",
      "drawDate": "2026-11-16",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 16 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "160817",
      "fourDigits": "0817",
      "threeDigitsTop": "817",
      "twoDigitsTop": "17",
      "twoDigitsBottom": "38"
    },
    {
      "id": "stock_dowjones-2026-11-13",
      "drawDate": "2026-11-13",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 13 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "234755",
      "fourDigits": "4755",
      "threeDigitsTop": "755",
      "twoDigitsTop": "55",
      "twoDigitsBottom": "46"
    },
    {
      "id": "stock_dowjones-2026-11-12",
      "drawDate": "2026-11-12",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 12 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "229709",
      "fourDigits": "9709",
      "threeDigitsTop": "709",
      "twoDigitsTop": "09",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_dowjones-2026-11-11",
      "drawDate": "2026-11-11",
      "drawDateThai": "\u0E1E\u0E38\u0E18 11 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "248649",
      "fourDigits": "8649",
      "threeDigitsTop": "649",
      "twoDigitsTop": "49",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_dowjones-2026-11-10",
      "drawDate": "2026-11-10",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 10 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "223189",
      "fourDigits": "3189",
      "threeDigitsTop": "189",
      "twoDigitsTop": "89",
      "twoDigitsBottom": "86"
    },
    {
      "id": "stock_dowjones-2026-11-09",
      "drawDate": "2026-11-09",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 9 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "238975",
      "fourDigits": "8975",
      "threeDigitsTop": "975",
      "twoDigitsTop": "75",
      "twoDigitsBottom": "02"
    },
    {
      "id": "stock_dowjones-2026-11-06",
      "drawDate": "2026-11-06",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 6 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "128573",
      "fourDigits": "8573",
      "threeDigitsTop": "573",
      "twoDigitsTop": "73",
      "twoDigitsBottom": "33"
    },
    {
      "id": "stock_dowjones-2026-11-05",
      "drawDate": "2026-11-05",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 5 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "152306",
      "fourDigits": "2306",
      "threeDigitsTop": "306",
      "twoDigitsTop": "06",
      "twoDigitsBottom": "06"
    },
    {
      "id": "stock_dowjones-2026-11-04",
      "drawDate": "2026-11-04",
      "drawDateThai": "\u0E1E\u0E38\u0E18 4 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "335612",
      "fourDigits": "5612",
      "threeDigitsTop": "612",
      "twoDigitsTop": "12",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_dowjones-2026-11-03",
      "drawDate": "2026-11-03",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 3 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "178672",
      "fourDigits": "8672",
      "threeDigitsTop": "672",
      "twoDigitsTop": "72",
      "twoDigitsBottom": "26"
    },
    {
      "id": "stock_dowjones-2026-11-02",
      "drawDate": "2026-11-02",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 2 \u0E1E\u0E24\u0E28\u0E08\u0E34\u0E01\u0E32\u0E22\u0E19 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "198398",
      "fourDigits": "8398",
      "threeDigitsTop": "398",
      "twoDigitsTop": "98",
      "twoDigitsBottom": "67"
    },
    {
      "id": "stock_dowjones-2026-10-30",
      "drawDate": "2026-10-30",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 30 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "177031",
      "fourDigits": "7031",
      "threeDigitsTop": "031",
      "twoDigitsTop": "31",
      "twoDigitsBottom": "25"
    },
    {
      "id": "stock_dowjones-2026-10-29",
      "drawDate": "2026-10-29",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 29 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "234256",
      "fourDigits": "4256",
      "threeDigitsTop": "256",
      "twoDigitsTop": "56",
      "twoDigitsBottom": "54"
    },
    {
      "id": "stock_dowjones-2026-10-28",
      "drawDate": "2026-10-28",
      "drawDateThai": "\u0E1E\u0E38\u0E18 28 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "247510",
      "fourDigits": "7510",
      "threeDigitsTop": "510",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "53"
    },
    {
      "id": "stock_dowjones-2026-10-27",
      "drawDate": "2026-10-27",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 27 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "237757",
      "fourDigits": "7757",
      "threeDigitsTop": "757",
      "twoDigitsTop": "57",
      "twoDigitsBottom": "99"
    },
    {
      "id": "stock_dowjones-2026-10-26",
      "drawDate": "2026-10-26",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 26 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "236158",
      "fourDigits": "6158",
      "threeDigitsTop": "158",
      "twoDigitsTop": "58",
      "twoDigitsBottom": "42"
    },
    {
      "id": "stock_dowjones-2026-10-23",
      "drawDate": "2026-10-23",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 23 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "221516",
      "fourDigits": "1516",
      "threeDigitsTop": "516",
      "twoDigitsTop": "16",
      "twoDigitsBottom": "82"
    },
    {
      "id": "stock_dowjones-2026-10-22",
      "drawDate": "2026-10-22",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 22 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "286798",
      "fourDigits": "6798",
      "threeDigitsTop": "798",
      "twoDigitsTop": "98",
      "twoDigitsBottom": "89"
    },
    {
      "id": "stock_dowjones-2026-10-21",
      "drawDate": "2026-10-21",
      "drawDateThai": "\u0E1E\u0E38\u0E18 21 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "285609",
      "fourDigits": "5609",
      "threeDigitsTop": "609",
      "twoDigitsTop": "09",
      "twoDigitsBottom": "21"
    },
    {
      "id": "stock_dowjones-2026-10-20",
      "drawDate": "2026-10-20",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 20 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "249588",
      "fourDigits": "9588",
      "threeDigitsTop": "588",
      "twoDigitsTop": "88",
      "twoDigitsBottom": "85"
    },
    {
      "id": "stock_dowjones-2026-10-19",
      "drawDate": "2026-10-19",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 19 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "196603",
      "fourDigits": "6603",
      "threeDigitsTop": "603",
      "twoDigitsTop": "03",
      "twoDigitsBottom": "38"
    },
    {
      "id": "stock_dowjones-2026-10-16",
      "drawDate": "2026-10-16",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 16 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "200241",
      "fourDigits": "0241",
      "threeDigitsTop": "241",
      "twoDigitsTop": "41",
      "twoDigitsBottom": "28"
    },
    {
      "id": "stock_dowjones-2026-10-15",
      "drawDate": "2026-10-15",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 15 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "217769",
      "fourDigits": "7769",
      "threeDigitsTop": "769",
      "twoDigitsTop": "69",
      "twoDigitsBottom": "21"
    },
    {
      "id": "stock_dowjones-2026-10-14",
      "drawDate": "2026-10-14",
      "drawDateThai": "\u0E1E\u0E38\u0E18 14 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "162148",
      "fourDigits": "2148",
      "threeDigitsTop": "148",
      "twoDigitsTop": "48",
      "twoDigitsBottom": "62"
    },
    {
      "id": "stock_dowjones-2026-10-13",
      "drawDate": "2026-10-13",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 13 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "167010",
      "fourDigits": "7010",
      "threeDigitsTop": "010",
      "twoDigitsTop": "10",
      "twoDigitsBottom": "45"
    },
    {
      "id": "stock_dowjones-2026-10-12",
      "drawDate": "2026-10-12",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 12 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "185055",
      "fourDigits": "5055",
      "threeDigitsTop": "055",
      "twoDigitsTop": "55",
      "twoDigitsBottom": "60"
    },
    {
      "id": "stock_dowjones-2026-10-09",
      "drawDate": "2026-10-09",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 9 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "165495",
      "fourDigits": "5495",
      "threeDigitsTop": "495",
      "twoDigitsTop": "95",
      "twoDigitsBottom": "31"
    },
    {
      "id": "stock_dowjones-2026-10-08",
      "drawDate": "2026-10-08",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 8 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "123164",
      "fourDigits": "3164",
      "threeDigitsTop": "164",
      "twoDigitsTop": "64",
      "twoDigitsBottom": "77"
    },
    {
      "id": "stock_dowjones-2026-10-07",
      "drawDate": "2026-10-07",
      "drawDateThai": "\u0E1E\u0E38\u0E18 7 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Wednesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18",
      "sixDigits": "117987",
      "fourDigits": "7987",
      "threeDigitsTop": "987",
      "twoDigitsTop": "87",
      "twoDigitsBottom": "41"
    },
    {
      "id": "stock_dowjones-2026-10-06",
      "drawDate": "2026-10-06",
      "drawDateThai": "\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23 6 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Tuesday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23",
      "sixDigits": "152128",
      "fourDigits": "2128",
      "threeDigitsTop": "128",
      "twoDigitsTop": "28",
      "twoDigitsBottom": "38"
    },
    {
      "id": "stock_dowjones-2026-10-05",
      "drawDate": "2026-10-05",
      "drawDateThai": "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C 5 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Monday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C",
      "sixDigits": "126790",
      "fourDigits": "6790",
      "threeDigitsTop": "790",
      "twoDigitsTop": "90",
      "twoDigitsBottom": "94"
    },
    {
      "id": "stock_dowjones-2026-10-02",
      "drawDate": "2026-10-02",
      "drawDateThai": "\u0E28\u0E38\u0E01\u0E23\u0E4C 2 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Friday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C",
      "sixDigits": "117696",
      "fourDigits": "7696",
      "threeDigitsTop": "696",
      "twoDigitsTop": "96",
      "twoDigitsBottom": "40"
    },
    {
      "id": "stock_dowjones-2026-10-01",
      "drawDate": "2026-10-01",
      "drawDateThai": "\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 1 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2569",
      "dayOfWeek": "Thursday",
      "dayOfWeekThai": "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35",
      "sixDigits": "092656",
      "fourDigits": "2656",
      "threeDigitsTop": "656",
      "twoDigitsTop": "56",
      "twoDigitsBottom": "51"
    }
  ]
};

// src/utils/lotteryTypes.ts
var LOTTERY_CONFIGS = {
  lao: {
    id: "lao",
    category: "main",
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
    hashtags: "#\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 #\u0E27\u0E34\u0E48\u0E07\u0E23\u0E39\u0E14\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 #2\u0E15\u0E31\u0E27\u0E1A\u0E19 #\u0E2B\u0E27\u0E22\u0E1E\u0E31\u0E12\u0E19\u0E32 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27"
  },
  hanoi: {
    id: "hanoi",
    category: "main",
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
    hashtags: "#\u0E2B\u0E27\u0E22\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21\u0E1B\u0E01\u0E15\u0E34 #\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21\u0E1B\u0E01\u0E15\u0E34 #\u0E2B\u0E27\u0E22\u0E2E\u0E32\u0E19\u0E2D\u0E22 #\u0E2E\u0E32\u0E19\u0E2D\u0E22\u0E1B\u0E01\u0E15\u0E34 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E40\u0E27\u0E35\u0E22\u0E14\u0E19\u0E32\u0E21 #\u0E27\u0E34\u0E48\u0E07\u0E23\u0E39\u0E14\u0E2E\u0E32\u0E19\u0E2D\u0E22 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2E\u0E32\u0E19\u0E2D\u0E22"
  },
  malay: {
    id: "malay",
    category: "main",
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
    hashtags: "#\u0E2B\u0E27\u0E22\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C #Magnum4D #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C #\u0E27\u0E34\u0E48\u0E07\u0E23\u0E39\u0E14\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C #2\u0E15\u0E31\u0E27\u0E1A\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E21\u0E32\u0E40\u0E25\u0E22\u0E4C"
  },
  thai: {
    id: "thai",
    category: "main",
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
    category: "main",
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
    category: "main",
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
  },
  // === หวยหุ้น 16 ประเภท (ดัชนีตลาดหลักทรัพย์จริง) ===
  stock_nikkei_m: {
    id: "stock_nikkei_m",
    category: "stock",
    stockSymbol: "^N225",
    stockSession: "morning",
    stockCutoffHm: "11:30",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E19\u0E34\u0E40\u0E04\u0E2D\u0E34\u0E40\u0E0A\u0E49\u0E32 (Nikkei 225)",
    shortName: "\u0E19\u0E34\u0E40\u0E04\u0E2D\u0E34\u0E40\u0E0A\u0E49\u0E32",
    flag: "\u{1F1EF}\u{1F1F5}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E23\u0E2D\u0E1A\u0E40\u0E0A\u0E49\u0E32\u0E0D\u0E35\u0E48\u0E1B\u0E38\u0E48\u0E19 11:30 JST)",
    drawHour: 9,
    drawMinute: 30,
    drawTimeLabel: "09:30 \u0E19.",
    cutoffTotalMin: 9 * 60 + 35,
    defaultAlertTime: "08:30",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35\u0E1B\u0E34\u0E14 (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "red",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E19\u0E34\u0E40\u0E04\u0E2D\u0E34 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E19\u0E34\u0E40\u0E04\u0E2D\u0E34 #\u0E19\u0E34\u0E40\u0E04\u0E2D\u0E34\u0E40\u0E0A\u0E49\u0E32 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E19\u0E34\u0E40\u0E04\u0E2D\u0E34 #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_china_m: {
    id: "stock_china_m",
    category: "stock",
    stockSymbol: "399001.SZ",
    stockSession: "morning",
    stockCutoffHm: "11:30",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E08\u0E35\u0E19\u0E40\u0E0A\u0E49\u0E32 (Shenzhen SZSE)",
    shortName: "\u0E08\u0E35\u0E19\u0E40\u0E0A\u0E49\u0E32",
    flag: "\u{1F1E8}\u{1F1F3}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E23\u0E2D\u0E1A\u0E40\u0E0A\u0E49\u0E32\u0E08\u0E35\u0E19 11:30 CST)",
    drawHour: 10,
    drawMinute: 30,
    drawTimeLabel: "10:30 \u0E19.",
    cutoffTotalMin: 10 * 60 + 35,
    defaultAlertTime: "09:30",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35\u0E1B\u0E34\u0E14 (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "orange",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E08\u0E35\u0E19 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E08\u0E35\u0E19 #\u0E08\u0E35\u0E19\u0E40\u0E0A\u0E49\u0E32 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E38\u0E49\u0E19\u0E08\u0E35\u0E19 #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_hangseng_m: {
    id: "stock_hangseng_m",
    category: "stock",
    stockSymbol: "^HSI",
    stockSession: "morning",
    stockCutoffHm: "12:00",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2E\u0E31\u0E48\u0E07\u0E40\u0E2A\u0E47\u0E07\u0E40\u0E0A\u0E49\u0E32 (Hang Seng)",
    shortName: "\u0E2E\u0E31\u0E48\u0E07\u0E40\u0E2A\u0E47\u0E07\u0E40\u0E0A\u0E49\u0E32",
    flag: "\u{1F1ED}\u{1F1F0}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E23\u0E2D\u0E1A\u0E40\u0E0A\u0E49\u0E32\u0E2E\u0E48\u0E2D\u0E07\u0E01\u0E07 12:00 HKT)",
    drawHour: 11,
    drawMinute: 0,
    drawTimeLabel: "11:00 \u0E19.",
    cutoffTotalMin: 11 * 60 + 5,
    defaultAlertTime: "10:00",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35\u0E1B\u0E34\u0E14 (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "fuchsia",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2E\u0E31\u0E48\u0E07\u0E40\u0E2A\u0E47\u0E07 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2E\u0E31\u0E48\u0E07\u0E40\u0E2A\u0E47\u0E07 #\u0E2E\u0E31\u0E48\u0E07\u0E40\u0E2A\u0E47\u0E07\u0E40\u0E0A\u0E49\u0E32 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2E\u0E31\u0E48\u0E07\u0E40\u0E2A\u0E47\u0E07 #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_taiwan: {
    id: "stock_taiwan",
    category: "stock",
    stockSymbol: "^TWII",
    stockSession: "daily",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E44\u0E15\u0E49\u0E2B\u0E27\u0E31\u0E19 (TAIEX)",
    shortName: "\u0E44\u0E15\u0E49\u0E2B\u0E27\u0E31\u0E19",
    flag: "\u{1F1F9}\u{1F1FC}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E15\u0E25\u0E32\u0E14\u0E44\u0E15\u0E49\u0E2B\u0E27\u0E31\u0E19 13:30 TST)",
    drawHour: 12,
    drawMinute: 30,
    drawTimeLabel: "12:30 \u0E19.",
    cutoffTotalMin: 12 * 60 + 35,
    defaultAlertTime: "11:30",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35\u0E1B\u0E34\u0E14 (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "sky",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E44\u0E15\u0E49\u0E2B\u0E27\u0E31\u0E19 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E44\u0E15\u0E49\u0E2B\u0E27\u0E31\u0E19 #\u0E2B\u0E38\u0E49\u0E19\u0E44\u0E15\u0E49\u0E2B\u0E27\u0E31\u0E19 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E44\u0E15\u0E49\u0E2B\u0E27\u0E31\u0E19 #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_nikkei_a: {
    id: "stock_nikkei_a",
    category: "stock",
    stockSymbol: "^N225",
    stockSession: "afternoon",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E19\u0E34\u0E40\u0E04\u0E2D\u0E34\u0E1A\u0E48\u0E32\u0E22 (Nikkei 225)",
    shortName: "\u0E19\u0E34\u0E40\u0E04\u0E2D\u0E34\u0E1A\u0E48\u0E32\u0E22",
    flag: "\u{1F1EF}\u{1F1F5}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E15\u0E25\u0E32\u0E14\u0E0D\u0E35\u0E48\u0E1B\u0E38\u0E48\u0E19 15:00/15:30 JST)",
    drawHour: 13,
    drawMinute: 0,
    drawTimeLabel: "13:00 \u0E19.",
    cutoffTotalMin: 13 * 60 + 5,
    defaultAlertTime: "12:00",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35\u0E1B\u0E34\u0E14 (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "red",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E19\u0E34\u0E40\u0E04\u0E2D\u0E34 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E19\u0E34\u0E40\u0E04\u0E2D\u0E34 #\u0E19\u0E34\u0E40\u0E04\u0E2D\u0E34\u0E1A\u0E48\u0E32\u0E22 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E19\u0E34\u0E40\u0E04\u0E2D\u0E34 #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_korea: {
    id: "stock_korea",
    category: "stock",
    stockSymbol: "^KS11",
    stockSession: "daily",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E40\u0E01\u0E32\u0E2B\u0E25\u0E35 (KOSPI)",
    shortName: "\u0E40\u0E01\u0E32\u0E2B\u0E25\u0E35",
    flag: "\u{1F1F0}\u{1F1F7}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E15\u0E25\u0E32\u0E14\u0E40\u0E01\u0E32\u0E2B\u0E25\u0E35 15:30 KST)",
    drawHour: 13,
    drawMinute: 30,
    drawTimeLabel: "13:30 \u0E19.",
    cutoffTotalMin: 13 * 60 + 35,
    defaultAlertTime: "12:30",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35\u0E1B\u0E34\u0E14 (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "blue",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E40\u0E01\u0E32\u0E2B\u0E25\u0E35 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E40\u0E01\u0E32\u0E2B\u0E25\u0E35 #\u0E2B\u0E38\u0E49\u0E19\u0E40\u0E01\u0E32\u0E2B\u0E25\u0E35 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E40\u0E01\u0E32\u0E2B\u0E25\u0E35 #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_china_a: {
    id: "stock_china_a",
    category: "stock",
    stockSymbol: "399001.SZ",
    stockSession: "afternoon",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E08\u0E35\u0E19\u0E1A\u0E48\u0E32\u0E22 (Shenzhen SZSE)",
    shortName: "\u0E08\u0E35\u0E19\u0E1A\u0E48\u0E32\u0E22",
    flag: "\u{1F1E8}\u{1F1F3}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E15\u0E25\u0E32\u0E14\u0E08\u0E35\u0E19 15:00 CST)",
    drawHour: 14,
    drawMinute: 0,
    drawTimeLabel: "14:00 \u0E19.",
    cutoffTotalMin: 14 * 60 + 5,
    defaultAlertTime: "13:00",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35\u0E1B\u0E34\u0E14 (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "orange",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E08\u0E35\u0E19 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E08\u0E35\u0E19 #\u0E08\u0E35\u0E19\u0E1A\u0E48\u0E32\u0E22 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E38\u0E49\u0E19\u0E08\u0E35\u0E19 #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_hangseng_a: {
    id: "stock_hangseng_a",
    category: "stock",
    stockSymbol: "^HSI",
    stockSession: "afternoon",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2E\u0E31\u0E48\u0E07\u0E40\u0E2A\u0E47\u0E07\u0E1A\u0E48\u0E32\u0E22 (Hang Seng)",
    shortName: "\u0E2E\u0E31\u0E48\u0E07\u0E40\u0E2A\u0E47\u0E07\u0E1A\u0E48\u0E32\u0E22",
    flag: "\u{1F1ED}\u{1F1F0}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E15\u0E25\u0E32\u0E14\u0E2E\u0E48\u0E2D\u0E07\u0E01\u0E07 16:00 HKT)",
    drawHour: 15,
    drawMinute: 0,
    drawTimeLabel: "15:00 \u0E19.",
    cutoffTotalMin: 15 * 60 + 5,
    defaultAlertTime: "14:00",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35\u0E1B\u0E34\u0E14 (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "fuchsia",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2E\u0E31\u0E48\u0E07\u0E40\u0E2A\u0E47\u0E07 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2E\u0E31\u0E48\u0E07\u0E40\u0E2A\u0E47\u0E07 #\u0E2E\u0E31\u0E48\u0E07\u0E40\u0E2A\u0E47\u0E07\u0E1A\u0E48\u0E32\u0E22 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2E\u0E31\u0E48\u0E07\u0E40\u0E2A\u0E47\u0E07 #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_singapore: {
    id: "stock_singapore",
    category: "stock",
    stockSymbol: "^STI",
    stockSession: "daily",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2A\u0E34\u0E07\u0E04\u0E42\u0E1B\u0E23\u0E4C (STI)",
    shortName: "\u0E2A\u0E34\u0E07\u0E04\u0E42\u0E1B\u0E23\u0E4C",
    flag: "\u{1F1F8}\u{1F1EC}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E15\u0E25\u0E32\u0E14\u0E2A\u0E34\u0E07\u0E04\u0E42\u0E1B\u0E23\u0E4C 17:00 SGT)",
    drawHour: 16,
    drawMinute: 30,
    drawTimeLabel: "16:30 \u0E19.",
    cutoffTotalMin: 16 * 60 + 35,
    defaultAlertTime: "15:30",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35\u0E1B\u0E34\u0E14 (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "teal",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2A\u0E34\u0E07\u0E04\u0E42\u0E1B\u0E23\u0E4C AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2A\u0E34\u0E07\u0E04\u0E42\u0E1B\u0E23\u0E4C #\u0E2B\u0E38\u0E49\u0E19\u0E2A\u0E34\u0E07\u0E04\u0E42\u0E1B\u0E23\u0E4C #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2A\u0E34\u0E07\u0E04\u0E42\u0E1B\u0E23\u0E4C #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_thai: {
    id: "stock_thai",
    category: "stock",
    stockSymbol: "^SET.BK",
    stockSession: "daily",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E44\u0E17\u0E22\u0E40\u0E22\u0E47\u0E19 (SET Index)",
    shortName: "\u0E2B\u0E38\u0E49\u0E19\u0E44\u0E17\u0E22",
    flag: "\u{1F1F9}\u{1F1ED}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E15\u0E25\u0E32\u0E14\u0E2B\u0E25\u0E31\u0E01\u0E17\u0E23\u0E31\u0E1E\u0E22\u0E4C\u0E44\u0E17\u0E22 ~16:40 \u0E19.)",
    drawHour: 16,
    drawMinute: 40,
    drawTimeLabel: "16:40 \u0E19.",
    cutoffTotalMin: 16 * 60 + 45,
    defaultAlertTime: "15:40",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35 SET (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "indigo",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E44\u0E17\u0E22 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E44\u0E17\u0E22 #\u0E2B\u0E38\u0E49\u0E19\u0E44\u0E17\u0E22\u0E40\u0E22\u0E47\u0E19 #SETIndex #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E38\u0E49\u0E19\u0E44\u0E17\u0E22 #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_india: {
    id: "stock_india",
    category: "stock",
    stockSymbol: "^BSESN",
    stockSession: "daily",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2D\u0E34\u0E19\u0E40\u0E14\u0E35\u0E22 (BSE Sensex)",
    shortName: "\u0E2D\u0E34\u0E19\u0E40\u0E14\u0E35\u0E22",
    flag: "\u{1F1EE}\u{1F1F3}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E15\u0E25\u0E32\u0E14\u0E2D\u0E34\u0E19\u0E40\u0E14\u0E35\u0E22 15:30 IST)",
    drawHour: 17,
    drawMinute: 30,
    drawTimeLabel: "17:30 \u0E19.",
    cutoffTotalMin: 17 * 60 + 35,
    defaultAlertTime: "16:30",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35\u0E1B\u0E34\u0E14 (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "yellow",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2D\u0E34\u0E19\u0E40\u0E14\u0E35\u0E22 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2D\u0E34\u0E19\u0E40\u0E14\u0E35\u0E22 #\u0E2B\u0E38\u0E49\u0E19\u0E2D\u0E34\u0E19\u0E40\u0E14\u0E35\u0E22 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2D\u0E34\u0E19\u0E40\u0E14\u0E35\u0E22 #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_egypt: {
    id: "stock_egypt",
    category: "stock",
    stockSymbol: "^CASE30",
    stockSession: "daily",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2D\u0E35\u0E22\u0E34\u0E1B\u0E15\u0E4C (EGX 30)",
    shortName: "\u0E2D\u0E35\u0E22\u0E34\u0E1B\u0E15\u0E4C",
    flag: "\u{1F1EA}\u{1F1EC}",
    drawDays: [0, 1, 2, 3, 4],
    drawScheduleLabel: "\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C\u2013\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35 (\u0E2B\u0E22\u0E38\u0E14\u0E28\u0E38\u0E01\u0E23\u0E4C\u2013\u0E40\u0E2A\u0E32\u0E23\u0E4C)",
    drawHour: 20,
    drawMinute: 0,
    drawTimeLabel: "20:00 \u0E19.",
    cutoffTotalMin: 20 * 60 + 5,
    defaultAlertTime: "18:30",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35\u0E1B\u0E34\u0E14 (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "amber",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2D\u0E35\u0E22\u0E34\u0E1B\u0E15\u0E4C AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2D\u0E35\u0E22\u0E34\u0E1B\u0E15\u0E4C #\u0E2B\u0E38\u0E49\u0E19\u0E2D\u0E35\u0E22\u0E34\u0E1B\u0E15\u0E4C #EGX30 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2D\u0E35\u0E22\u0E34\u0E1B\u0E15\u0E4C #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_russia: {
    id: "stock_russia",
    category: "stock",
    stockSymbol: "IMOEX",
    stockSession: "daily",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E23\u0E31\u0E2A\u0E40\u0E0B\u0E35\u0E22 (MOEX Russia)",
    shortName: "\u0E23\u0E31\u0E2A\u0E40\u0E0B\u0E35\u0E22",
    flag: "\u{1F1F7}\u{1F1FA}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E23\u0E2D\u0E1A\u0E2B\u0E25\u0E31\u0E01\u0E21\u0E2D\u0E2A\u0E42\u0E01 ~22:45 \u0E19.)",
    drawHour: 22,
    drawMinute: 45,
    drawTimeLabel: "22:45 \u0E19.",
    cutoffTotalMin: 22 * 60 + 50,
    defaultAlertTime: "21:45",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35 IMOEX (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "violet",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E23\u0E31\u0E2A\u0E40\u0E0B\u0E35\u0E22 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E23\u0E31\u0E2A\u0E40\u0E0B\u0E35\u0E22 #\u0E2B\u0E38\u0E49\u0E19\u0E23\u0E31\u0E2A\u0E40\u0E0B\u0E35\u0E22 #IMOEX #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E23\u0E31\u0E2A\u0E40\u0E0B\u0E35\u0E22 #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_germany: {
    id: "stock_germany",
    category: "stock",
    stockSymbol: "^GDAXI",
    stockSession: "daily",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E40\u0E22\u0E2D\u0E23\u0E21\u0E31\u0E19 (DAX)",
    shortName: "\u0E40\u0E22\u0E2D\u0E23\u0E21\u0E31\u0E19",
    flag: "\u{1F1E9}\u{1F1EA}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E15\u0E25\u0E32\u0E14\u0E41\u0E1F\u0E23\u0E07\u0E01\u0E4C\u0E40\u0E1F\u0E34\u0E23\u0E4C\u0E15 ~23:00 \u0E19.)",
    drawHour: 23,
    drawMinute: 0,
    drawTimeLabel: "23:00 \u0E19.",
    cutoffTotalMin: 23 * 60 + 5,
    defaultAlertTime: "18:30",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35 DAX (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "emerald",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E40\u0E22\u0E2D\u0E23\u0E21\u0E31\u0E19 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E40\u0E22\u0E2D\u0E23\u0E21\u0E31\u0E19 #\u0E2B\u0E38\u0E49\u0E19\u0E40\u0E22\u0E2D\u0E23\u0E21\u0E31\u0E19 #DAX #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E40\u0E22\u0E2D\u0E23\u0E21\u0E31\u0E19 #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_uk: {
    id: "stock_uk",
    category: "stock",
    stockSymbol: "^FTSE",
    stockSession: "daily",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2D\u0E31\u0E07\u0E01\u0E24\u0E29 (FTSE 100)",
    shortName: "\u0E2D\u0E31\u0E07\u0E01\u0E24\u0E29",
    flag: "\u{1F1EC}\u{1F1E7}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E15\u0E25\u0E32\u0E14\u0E25\u0E2D\u0E19\u0E14\u0E2D\u0E19 ~23:00/23:30 \u0E19.)",
    drawHour: 23,
    drawMinute: 0,
    drawTimeLabel: "23:00 \u0E19.",
    cutoffTotalMin: 23 * 60 + 5,
    defaultAlertTime: "18:30",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35 FTSE (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "blue",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2D\u0E31\u0E07\u0E01\u0E24\u0E29 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E2D\u0E31\u0E07\u0E01\u0E24\u0E29 #\u0E2B\u0E38\u0E49\u0E19\u0E2D\u0E31\u0E07\u0E01\u0E24\u0E29 #FTSE100 #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2D\u0E31\u0E07\u0E01\u0E24\u0E29 #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  },
  stock_dowjones: {
    id: "stock_dowjones",
    category: "stock",
    stockSymbol: "^DJI",
    stockSession: "daily",
    name: "\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E14\u0E32\u0E27\u0E42\u0E08\u0E19\u0E2A\u0E4C (Dow Jones)",
    shortName: "\u0E14\u0E32\u0E27\u0E42\u0E08\u0E19\u0E2A\u0E4C",
    flag: "\u{1F1FA}\u{1F1F8}",
    drawDays: [1, 2, 3, 4, 5],
    drawScheduleLabel: "\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C\u2013\u0E28\u0E38\u0E01\u0E23\u0E4C (\u0E1B\u0E34\u0E14\u0E15\u0E25\u0E32\u0E14\u0E2A\u0E2B\u0E23\u0E31\u0E10 ~03:00\u201304:00 \u0E19. \u0E15\u0E32\u0E21\u0E40\u0E27\u0E25\u0E32\u0E44\u0E17\u0E22)",
    drawHour: 4,
    drawMinute: 0,
    drawTimeLabel: "04:00 \u0E19.",
    cutoffTotalMin: 4 * 60 + 5,
    defaultAlertTime: "18:30",
    defaultDaysAheadPost: 1,
    fullDigitsLabel: "\u0E14\u0E31\u0E0A\u0E19\u0E35 DJI (\u0E17\u0E49\u0E32\u0E22 6 \u0E2B\u0E25\u0E31\u0E01)",
    fullDigitsLength: 6,
    fourDigitsLabel: "4 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E14\u0E31\u0E0A\u0E19\u0E35",
    hasAnimals: false,
    accentColor: "violet",
    pageDefaultName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E14\u0E32\u0E27\u0E42\u0E08\u0E19\u0E2A\u0E4C AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    hashtags: "#\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19\u0E14\u0E32\u0E27\u0E42\u0E08\u0E19\u0E2A\u0E4C #\u0E2B\u0E38\u0E49\u0E19\u0E14\u0E32\u0E27\u0E42\u0E08\u0E19\u0E2A\u0E4C #DowJones #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E14\u0E32\u0E27\u0E42\u0E08\u0E19\u0E2A\u0E4C #\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E2B\u0E38\u0E49\u0E19"
  }
};
var MAIN_LOTTERY_TYPES = ["lao", "hanoi", "malay", "thai", "baac", "gsb"];
var STOCK_LOTTERY_TYPES = [
  "stock_nikkei_m",
  "stock_china_m",
  "stock_hangseng_m",
  "stock_taiwan",
  "stock_nikkei_a",
  "stock_korea",
  "stock_china_a",
  "stock_hangseng_a",
  "stock_singapore",
  "stock_thai",
  "stock_india",
  "stock_egypt",
  "stock_russia",
  "stock_germany",
  "stock_uk",
  "stock_dowjones"
];
var ALL_LOTTERY_TYPES = [...MAIN_LOTTERY_TYPES, ...STOCK_LOTTERY_TYPES];
function isStockLottery(type) {
  return LOTTERY_CONFIGS[type]?.category === "stock";
}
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
function isDistinctDigits2D(pair) {
  return /^\d{2}$/.test(pair) && pair[0] !== pair[1];
}
function isDistinctDigits3D(code) {
  return /^\d{3}$/.test(code) && code[0] !== code[1] && code[1] !== code[2] && code[0] !== code[2];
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
  const nonDoublePairs = pairs.filter((p) => isDistinctDigits2D(p.pair));
  const out = [];
  const tCnt = new Array(10).fill(0);
  const uCnt = new Array(10).fill(0);
  for (const p of nonDoublePairs) {
    if (out.length >= maxCap) break;
    const t = parseInt(p.pair[0], 10);
    const u = parseInt(p.pair[1], 10);
    if (tCnt[t] < maxSameDigit && uCnt[u] < maxSameDigit) {
      out.push(p.pair);
      tCnt[t]++;
      uCnt[u]++;
    }
  }
  for (const p of nonDoublePairs) {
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
        if (x === y) continue;
        let s = tScore2[x] + uScore2[y];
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
      if (x === y) continue;
      let s = tScore[x] + uScore[y];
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
    if (coreSets13.length >= 15) break;
    if (!seenSig.has(cd.sig) && isDistinctDigits3D(cd.code)) {
      seenSig.add(cd.sig);
      coreSets13.push(cd.code);
    }
  }
  if (coreSets13.length < 15) {
    for (let i = 0; i < rankedDigits.length && coreSets13.length < 15; i++) {
      for (let j = i + 1; j < rankedDigits.length && coreSets13.length < 15; j++) {
        for (let k = j + 1; k < rankedDigits.length && coreSets13.length < 15; k++) {
          const a = rankedDigits[i];
          const b = rankedDigits[j];
          const c = rankedDigits[k];
          const sig = [a, b, c].sort().join("");
          const code = `${a}${b}${c}`;
          if (!seenSig.has(sig) && isDistinctDigits3D(code)) {
            seenSig.add(sig);
            coreSets13.push(code);
          }
        }
      }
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
  const d1 = rankedDigits[1];
  const d2 = rankedDigits[2];
  const doubleShieldSets = [];
  const all15Sets = coreSets13.filter(isDistinctDigits3D).slice(0, 15);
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
      if (x === y) continue;
      const mTopT = topTTrans[latestTopT][x] / topTDenom * 60;
      const mTopU = topUTrans[latestTopU][y] / topUDenom * 60;
      const crossBonus = topCross[x][y] * 2;
      let sTop = lotteryType === "lao" ? positionalGapCurveSmooth(tLastSeen[x]) * 1.1 + positionalGapCurveSmooth(uLastSeen[y]) * 1.1 + 0.35 * (tenScores[x] + unitScores[y]) + mTopT + mTopU + crossBonus : tenScores[x] + unitScores[y] + mTopT + mTopU + crossBonus;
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
  const permutations6 = generateUniquePermutations3D(main3D).filter(isDistinctDigits3D);
  while (permutations6.length < 6 && coreSets13[permutations6.length]) {
    if (isDistinctDigits3D(coreSets13[permutations6.length])) {
      permutations6.push(coreSets13[permutations6.length]);
    } else {
      break;
    }
  }
  const w4Sets = [main3D];
  for (let i = 0; i < core4.length && w4Sets.length < 4; i++) {
    const sub = core4.filter((_, idx) => idx !== i).join("");
    if (!w4Sets.includes(sub) && isDistinctDigits3D(sub)) w4Sets.push(sub);
  }
  const w5Sets = [main3D];
  for (let i = 0; i < core5.length && w5Sets.length < 10; i++) {
    for (let j = i + 1; j < core5.length && w5Sets.length < 10; j++) {
      for (let k = j + 1; k < core5.length && w5Sets.length < 10; k++) {
        const s = `${core5[i]}${core5[j]}${core5[k]}`;
        if (!w5Sets.includes(s) && isDistinctDigits3D(s)) w5Sets.push(s);
      }
    }
  }
  const twoTopList = top2PairsRanked.filter(isDistinctDigits2D).slice(0, 6);
  const twoBottomList = bottom2PairsRanked.filter(isDistinctDigits2D).slice(0, 6);
  const derivedTop2 = twoTopList[0] || main3D.slice(-2);
  const derivedBottom2 = twoBottomList[0] || `${kDigit}${hDigit}`;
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
      coverageAdvantage: `\u0E1E\u0E2D\u0E23\u0E4C\u0E15 15 \u0E0A\u0E38\u0E14 V6.0 (\u0E04\u0E31\u0E14\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E40\u0E25\u0E02\u0E44\u0E21\u0E48\u0E0B\u0E49\u0E33\u0E2B\u0E25\u0E31\u0E01\u0E08\u0E32\u0E01\u0E41\u0E01\u0E19 ${core7String(rankedDigits)}) Backtest 35 \u0E07\u0E27\u0E14 \u0E42\u0E15\u0E4A\u0E14\u0E40\u0E02\u0E49\u0E32 ${backtestReport.toad15Rate}% / \u0E15\u0E23\u0E07 ${backtestReport.direct15Rate}%`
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
var YAHOO_CACHE_TTL_MS = 2 * 60 * 1e3;
var yahooChartCache = /* @__PURE__ */ new Map();
function formatLocalDateAndHm(tsSec, tz) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).formatToParts(new Date(tsSec * 1e3));
  const get = (t) => parts.find((p) => p.type === t)?.value || "00";
  return {
    iso: `${get("year")}-${get("month")}-${get("day")}`,
    hm: `${get("hour")}:${get("minute")}`
  };
}
function buildStockLotteryDraw(type, iso, close, prevClose) {
  const closeCents = Math.round(close * 100);
  const diffCents = Math.round(Math.abs(close - prevClose) * 100);
  const intPart = Math.floor(closeCents / 100);
  const decPart = String(closeCents % 100).padStart(2, "0");
  const twoDigitsBottom = String(diffCents % 100).padStart(2, "0");
  const lastIntDigit = String(intPart % 10);
  const last2Int = String(intPart % 100).padStart(2, "0");
  const sixDigits = String(closeCents).slice(-6).padStart(6, "0");
  const meta = resolveDateMeta(iso);
  return {
    id: `${type}-${iso}`,
    drawDate: iso,
    drawDateThai: meta.drawDateThai,
    dayOfWeek: meta.dayOfWeek,
    dayOfWeekThai: meta.dayOfWeekThai,
    sixDigits,
    fourDigits: `${last2Int}${decPart}`,
    threeDigitsTop: `${lastIntDigit}${decPart}`,
    twoDigitsTop: decPart,
    twoDigitsBottom
  };
}
async function fetchYahooChartCached(symbol, interval, range = "1mo") {
  const key = `${symbol}:${interval}:${range}`;
  const cached = yahooChartCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < YAHOO_CACHE_TTL_MS) {
    return cached;
  }
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol
  )}?range=${range}&interval=${interval}`;
  const raw = await fetchTextWithTimeout(url, 6e3);
  const json = JSON.parse(raw);
  const result = json?.chart?.result?.[0];
  if (!result) {
    throw new Error(`\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E14\u0E31\u0E0A\u0E19\u0E35 ${symbol}`);
  }
  const tz = result.meta?.exchangeTimezoneName || "Asia/Bangkok";
  const timestamps = Array.isArray(result.timestamp) ? result.timestamp : [];
  const closes = result.indicators?.quote?.[0]?.close || [];
  const dailyMap = /* @__PURE__ */ new Map();
  const byDayBars = interval === "30m" ? /* @__PURE__ */ new Map() : void 0;
  for (let i = 0; i < timestamps.length; i++) {
    const c = closes[i];
    if (typeof c !== "number" || !Number.isFinite(c)) continue;
    const { iso, hm } = formatLocalDateAndHm(timestamps[i], tz);
    dailyMap.set(iso, c);
    if (byDayBars) {
      let arr = byDayBars.get(iso);
      if (!arr) {
        arr = [];
        byDayBars.set(iso, arr);
      }
      arr.push({ hm, c });
    }
  }
  const series = Array.from(dailyMap.entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([iso, close]) => ({ iso, close }));
  const entry = {
    fetchedAt: Date.now(),
    tz,
    series,
    meta: result.meta || {},
    byDayBars
  };
  yahooChartCache.set(key, entry);
  return entry;
}
var EXCHANGE_CLOSE_HM = {
  "^N225": "15:35",
  "399001.SZ": "15:05",
  "^HSI": "16:10",
  "^TWII": "13:35",
  "^KS11": "15:35",
  "^STI": "17:05",
  "^SET.BK": "16:40",
  "^BSESN": "15:35",
  "^CASE30": "14:35",
  "^GDAXI": "17:35",
  "^FTSE": "16:35",
  "^DJI": "16:05"
};
function isLocalSessionClosed(iso, tz, closeHm) {
  const nowLocal = formatLocalDateAndHm(Math.floor(Date.now() / 1e3), tz);
  if (iso < nowLocal.iso) return true;
  if (iso > nowLocal.iso) return false;
  return nowLocal.hm >= closeHm;
}
async function fetchLiveRussiaMoexResults() {
  const sourceName = "MOEX ISS Official (IMOEX)";
  try {
    const fromDate = new Date(Date.now() - 45 * 864e5).toISOString().slice(0, 10);
    const url = `https://iss.moex.com/iss/history/engines/stock/markets/index/securities/IMOEX.json?from=${fromDate}&iss.meta=off&history.columns=TRADEDATE,CLOSE`;
    const raw = await fetchTextWithTimeout(url, 4e3);
    const json = JSON.parse(raw);
    const rows = json?.history?.data || [];
    const valid = rows.filter((r) => typeof r?.[0] === "string" && typeof r?.[1] === "number" && Number.isFinite(r[1])).sort((a, b) => a[0].localeCompare(b[0]));
    const draws = [];
    for (let i = 1; i < valid.length; i++) {
      draws.push(buildStockLotteryDraw("stock_russia", valid[i][0], valid[i][1], valid[i - 1][1]));
    }
    const fetchedDraws = draws.sort((a, b) => b.drawDate.localeCompare(a.drawDate)).slice(0, 20);
    return {
      lotteryType: "stock_russia",
      sourceName,
      fetchedDraws,
      ok: fetchedDraws.length > 0,
      error: fetchedDraws.length === 0 ? "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E1B\u0E34\u0E14\u0E15\u0E25\u0E32\u0E14 IMOEX \u0E07\u0E27\u0E14\u0E43\u0E2B\u0E21\u0E48" : void 0
    };
  } catch (err) {
    return {
      lotteryType: "stock_russia",
      sourceName,
      fetchedDraws: [],
      ok: false,
      error: `\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D MOEX ISS \u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 (${err?.message || "timeout"}) \u2014 \u0E43\u0E0A\u0E49\u0E2A\u0E16\u0E34\u0E15\u0E34 IMOEX \u0E17\u0E35\u0E48\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E41\u0E25\u0E49\u0E27\u0E43\u0E19\u0E23\u0E30\u0E1A\u0E1A`
    };
  }
}
async function fetchLiveStockResults(type) {
  if (type === "stock_russia") {
    return fetchLiveRussiaMoexResults();
  }
  const cfg = LOTTERY_CONFIGS[type];
  const symbol = cfg.stockSymbol;
  if (!symbol) {
    return {
      lotteryType: type,
      sourceName: "Yahoo Finance",
      fetchedDraws: [],
      ok: false,
      error: `\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E2A\u0E31\u0E0D\u0E25\u0E31\u0E01\u0E29\u0E13\u0E4C\u0E14\u0E31\u0E0A\u0E19\u0E35\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A ${type}`
    };
  }
  const isMorning = cfg.stockSession === "morning" && Boolean(cfg.stockCutoffHm);
  const sourceName = isMorning ? `Yahoo Finance (${symbol} \u0E23\u0E2D\u0E1A\u0E40\u0E0A\u0E49\u0E32 ${cfg.stockCutoffHm})` : `Yahoo Finance (${symbol})`;
  try {
    if (isMorning) {
      const [intraday, daily] = await Promise.all([
        fetchYahooChartCached(symbol, "30m", "1mo"),
        fetchYahooChartCached(symbol, "1d", "1mo")
      ]);
      const cutoffHm = cfg.stockCutoffHm;
      const aftMap = new Map(daily.series.map((p) => [p.iso, p.close]));
      const aftDates = daily.series.map((p) => p.iso).sort();
      const draws2 = [];
      const dayEntries = Array.from(intraday.byDayBars?.entries() || []).sort(
        (a, b) => a[0].localeCompare(b[0])
      );
      for (const [iso, bars] of dayEntries) {
        if (!isLocalSessionClosed(iso, intraday.tz, cutoffHm)) continue;
        const eligible = bars.filter((b) => b.hm <= cutoffHm);
        if (eligible.length === 0) continue;
        const morningClose = eligible[eligible.length - 1].c;
        const prevDates = aftDates.filter((d) => d < iso);
        if (prevDates.length === 0) continue;
        const prevAft = aftMap.get(prevDates[prevDates.length - 1]);
        if (typeof prevAft !== "number") continue;
        draws2.push(buildStockLotteryDraw(type, iso, morningClose, prevAft));
      }
      const fetchedDraws2 = draws2.sort((a, b) => b.drawDate.localeCompare(a.drawDate)).slice(0, 15);
      return {
        lotteryType: type,
        sourceName,
        fetchedDraws: fetchedDraws2,
        ok: fetchedDraws2.length > 0,
        error: fetchedDraws2.length === 0 ? "\u0E15\u0E25\u0E32\u0E14\u0E23\u0E2D\u0E1A\u0E40\u0E0A\u0E49\u0E32\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E1B\u0E34\u0E14\u0E2B\u0E23\u0E37\u0E2D\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E43\u0E2B\u0E21\u0E48" : void 0
      };
    }
    const use30mDailyFallback = symbol === "^SET.BK" || symbol === "^CASE30";
    const closeHm = EXCHANGE_CLOSE_HM[symbol] || "17:00";
    const chart = await fetchYahooChartCached(symbol, use30mDailyFallback ? "30m" : "1d", "1mo");
    const cleanSeries = chart.series.filter(
      (p) => isLocalSessionClosed(p.iso, chart.tz, closeHm)
    );
    if (use30mDailyFallback && cleanSeries.length > 0 && typeof chart.meta?.regularMarketPrice === "number") {
      const mTime = typeof chart.meta?.regularMarketTime === "number" ? chart.meta.regularMarketTime : null;
      if (mTime) {
        const marketLocal = formatLocalDateAndHm(mTime, chart.tz);
        if (isLocalSessionClosed(marketLocal.iso, chart.tz, closeHm)) {
          const idx = cleanSeries.findIndex((p) => p.iso === marketLocal.iso);
          if (idx >= 0) {
            cleanSeries[idx] = { iso: marketLocal.iso, close: chart.meta.regularMarketPrice };
          } else if (marketLocal.iso > cleanSeries[cleanSeries.length - 1].iso) {
            cleanSeries.push({ iso: marketLocal.iso, close: chart.meta.regularMarketPrice });
          }
        }
      }
    }
    const draws = [];
    for (let i = 1; i < cleanSeries.length; i++) {
      draws.push(
        buildStockLotteryDraw(type, cleanSeries[i].iso, cleanSeries[i].close, cleanSeries[i - 1].close)
      );
    }
    const fetchedDraws = draws.sort((a, b) => b.drawDate.localeCompare(a.drawDate)).slice(0, 15);
    return {
      lotteryType: type,
      sourceName,
      fetchedDraws,
      ok: fetchedDraws.length > 0,
      error: fetchedDraws.length === 0 ? "\u0E15\u0E25\u0E32\u0E14\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E1B\u0E34\u0E14\u0E2B\u0E23\u0E37\u0E2D\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E1B\u0E34\u0E14\u0E15\u0E25\u0E32\u0E14\u0E43\u0E2B\u0E21\u0E48" : void 0
    };
  } catch (err) {
    return {
      lotteryType: type,
      sourceName,
      fetchedDraws: [],
      ok: false,
      error: err?.message || `\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E14\u0E36\u0E07\u0E1C\u0E25\u0E14\u0E31\u0E0A\u0E19\u0E35 ${symbol} \u0E44\u0E14\u0E49`
    };
  }
}
async function fetchLiveResultsByType(type) {
  if (type === "hanoi") return fetchLiveHanoiResults();
  if (type === "malay") return fetchLiveMalayResults();
  if (type === "thai") return fetchLiveThaiResults();
  if (type === "baac") return fetchLiveBaacResults();
  if (type === "gsb") return fetchLiveGsbResults();
  if (isStockLottery(type)) return fetchLiveStockResults(type);
  return fetchLiveLaoResults();
}

// src/utils/tensDigitEngineV3.ts
var OVERHEATED_PENALTY = 0.12;
var DEFAULT_GREEN_BASE_THRESHOLD = 0.68;
var DEFAULT_SINGLE_PROFIT_THRESHOLD = 0.74;
var MIN_ANTI_INVERSION_EDGE_PERCENT = 5;
var CIRCUIT_BREAKER_LIMIT = 2;
var DAY_POWER_PROFILES_V3 = {
  0: { dayIndex: 0, dayEn: "Sunday", dayThai: "\u0E27\u0E31\u0E19\u0E2D\u0E32\u0E17\u0E34\u0E15\u0E22\u0E4C", kamlangWan: 6, auspiciousDigits: [1, 6, 4, 9], colorHex: "#f43f5e" },
  1: { dayIndex: 1, dayEn: "Monday", dayThai: "\u0E27\u0E31\u0E19\u0E08\u0E31\u0E19\u0E17\u0E23\u0E4C", kamlangWan: 15, auspiciousDigits: [2, 4, 7, 9], colorHex: "#f59e0b" },
  2: { dayIndex: 2, dayEn: "Tuesday", dayThai: "\u0E27\u0E31\u0E19\u0E2D\u0E31\u0E07\u0E04\u0E32\u0E23", kamlangWan: 8, auspiciousDigits: [3, 5, 8, 1], colorHex: "#ec4899" },
  3: { dayIndex: 3, dayEn: "Wednesday", dayThai: "\u0E27\u0E31\u0E19\u0E1E\u0E38\u0E18", kamlangWan: 17, auspiciousDigits: [4, 8, 2, 5], colorHex: "#10b981" },
  4: { dayIndex: 4, dayEn: "Thursday", dayThai: "\u0E27\u0E31\u0E19\u0E1E\u0E24\u0E2B\u0E31\u0E2A\u0E1A\u0E14\u0E35", kamlangWan: 19, auspiciousDigits: [5, 7, 1, 9], colorHex: "#f97316" },
  5: { dayIndex: 5, dayEn: "Friday", dayThai: "\u0E27\u0E31\u0E19\u0E28\u0E38\u0E01\u0E23\u0E4C", kamlangWan: 21, auspiciousDigits: [6, 9, 3, 1], colorHex: "#06b6d4" },
  6: { dayIndex: 6, dayEn: "Saturday", dayThai: "\u0E27\u0E31\u0E19\u0E40\u0E2A\u0E32\u0E23\u0E4C", kamlangWan: 10, auspiciousDigits: [7, 0, 5, 8], colorHex: "#8b5cf6" }
};
var DEFAULT_WEIGHTS_V3 = {
  w1: 0.4,
  w2: 0.3,
  w3: 0.2,
  w4: 0.1
};
var DEFAULT_TENS_CONFIG_V3 = {
  weights: { ...DEFAULT_WEIGHTS_V3 },
  dayFactorEnabled: true,
  dayFactorMode: "empirical"
};
function clamp01(val) {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(1, val));
}
function isTwoDigitString(raw) {
  if (!raw) return false;
  return /^\d{2}$/.test(raw.trim());
}
function isTwoDigitDouble(twoDigit) {
  const s = twoDigit.trim();
  return /^\d{2}$/.test(s) && s[0] === s[1];
}
function extractTensPair(draw) {
  const top = (draw.twoDigitsTop || "").trim();
  const bot = (draw.twoDigitsBottom || "").trim();
  if (!isTwoDigitString(top) || !isTwoDigitString(bot)) {
    return null;
  }
  return [parseInt(top[0], 10), parseInt(bot[0], 10)];
}
function getDayProfileFromIsoV3(isoDate) {
  const parts = String(isoDate || "").split("-").map((x) => parseInt(x, 10));
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return DAY_POWER_PROFILES_V3[(/* @__PURE__ */ new Date()).getUTCDay()];
  }
  const dt = new Date(Date.UTC(parts[0], (parts[1] || 1) - 1, parts[2] || 1));
  return DAY_POWER_PROFILES_V3[dt.getUTCDay()] || DAY_POWER_PROFILES_V3[0];
}
function getEffectiveWeightsV3(config) {
  const rawW1 = Math.max(0, config.weights.w1);
  const rawW2 = Math.max(0, config.weights.w2);
  const rawW3 = Math.max(0, config.weights.w3);
  const rawW4 = Math.max(0, config.weights.w4);
  if (!config.dayFactorEnabled || rawW4 <= 0) {
    const baseSum = rawW1 + rawW2 + rawW3;
    if (baseSum <= 1e-12) {
      return { w1: 4 / 9, w2: 3 / 9, w3: 2 / 9, w4: 0 };
    }
    return {
      w1: rawW1 / baseSum,
      w2: rawW2 / baseSum,
      w3: rawW3 / baseSum,
      w4: 0
    };
  }
  const total = rawW1 + rawW2 + rawW3 + rawW4;
  if (total <= 1e-12) {
    return { ...DEFAULT_WEIGHTS_V3 };
  }
  return {
    w1: rawW1 / total,
    w2: rawW2 / total,
    w3: rawW3 / total,
    w4: rawW4 / total
  };
}
function minMaxNormalize(values) {
  let min = Infinity;
  let max = -Infinity;
  for (const v of values) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const span = max - min;
  if (!Number.isFinite(span) || span <= 1e-12) {
    return values.map(() => 0.5);
  }
  return values.map((v) => clamp01((v - min) / span));
}
function sortDrawsAscending(draws) {
  return [...draws].sort((a, b) => a.drawDate.localeCompare(b.drawDate));
}
function createInitialCircuitState() {
  return {
    inRedZone: false,
    consecutivePlayMisses: 0,
    shadowActive: false,
    shadowHitSinceRed: false,
    lastPlayOutcome: null,
    lastPlayDrawDate: null,
    lastRedTriggerDate: null,
    lastUnlockDate: null,
    totalTriggers: 0,
    estimatedCapitalSaved: 0
  };
}
function evaluateTwinAnomalyGuard(validDrawsAsc) {
  const recent10 = validDrawsAsc.slice(-10);
  let doubleCount = 0;
  const examples = [];
  for (const d of recent10) {
    const top = (d.twoDigitsTop || "").trim();
    const bot = (d.twoDigitsBottom || "").trim();
    if (isTwoDigitDouble(top)) {
      doubleCount += 1;
      if (examples.length < 8) examples.push(`\u0E1A\u0E19 ${top}`);
    }
    if (isTwoDigitDouble(bot)) {
      doubleCount += 1;
      if (examples.length < 8) examples.push(`\u0E25\u0E48\u0E32\u0E07 ${bot}`);
    }
  }
  const isActive = doubleCount > 3;
  return {
    recent10DrawsChecked: recent10.length,
    doubleCount,
    threshold: 3,
    isActive,
    thresholdAdjustment: isActive ? 0.05 : 0,
    doubleExamples: examples
  };
}
function computeTensDigitV3Scores(drawsAscOrAny, targetDateIso, config = DEFAULT_TENS_CONFIG_V3, circuitStateInput, isAlreadySortedAndFiltered = false) {
  const validDrawsAsc = isAlreadySortedAndFiltered ? drawsAscOrAny.slice(-500) : sortDrawsAscending(drawsAscOrAny).filter((d) => extractTensPair(d) !== null).slice(-500);
  const N = validDrawsAsc.length;
  const dayProfile = getDayProfileFromIsoV3(targetDateIso);
  const effectiveWeights = getEffectiveWeightsV3(config);
  const circuitState = circuitStateInput ? { ...circuitStateInput } : createInitialCircuitState();
  const tensPairs = validDrawsAsc.map((d) => extractTensPair(d));
  const latestDraw = N > 0 ? validDrawsAsc[N - 1] : null;
  const latestTensPair = N > 0 ? tensPairs[N - 1] : null;
  const weightedHits = new Array(10).fill(0);
  const totalHits = new Array(10).fill(0);
  const recent30Hits = new Array(10).fill(0);
  let totalWeight = 0;
  for (let i = 0; i < N; i++) {
    const age = N - 1 - i;
    const w = age < 30 ? 2.5 : 1;
    const [topT, botT] = tensPairs[i];
    totalWeight += w * 2;
    weightedHits[topT] += w;
    weightedHits[botT] += w;
    totalHits[topT] += 1;
    totalHits[botT] += 1;
    if (age < 30) {
      recent30Hits[topT] += 1;
      recent30Hits[botT] += 1;
    }
  }
  const rawW1 = weightedHits.map((h) => totalWeight > 0 ? h / totalWeight : 0.1);
  const normW1 = minMaxNormalize(rawW1);
  const currentGaps = new Array(10).fill(N);
  const avgGaps = new Array(10).fill(5);
  const gapRatios = new Array(10).fill(1);
  const rawW2 = new Array(10).fill(0.5);
  for (let d = 0; d < 10; d++) {
    const occurrenceIndices = [];
    for (let i = 0; i < N; i++) {
      if (tensPairs[i][0] === d || tensPairs[i][1] === d) {
        occurrenceIndices.push(i);
      }
    }
    if (occurrenceIndices.length === 0) {
      currentGaps[d] = N;
      avgGaps[d] = Math.max(5, N / 2);
      gapRatios[d] = avgGaps[d] > 0 ? currentGaps[d] / avgGaps[d] : 1;
      rawW2[d] = 0.25;
      continue;
    }
    const lastIdx = occurrenceIndices[occurrenceIndices.length - 1];
    const currentGap = N - 1 - lastIdx;
    currentGaps[d] = currentGap;
    let avgGap = 5;
    if (occurrenceIndices.length >= 2) {
      let gapSum = 0;
      for (let k = 1; k < occurrenceIndices.length; k++) {
        gapSum += occurrenceIndices[k] - occurrenceIndices[k - 1];
      }
      avgGap = Math.max(1, gapSum / (occurrenceIndices.length - 1));
    } else if (N > 0) {
      avgGap = Math.max(2, N / Math.max(1, occurrenceIndices.length));
    }
    avgGaps[d] = avgGap;
    const ratio = currentGap / avgGap;
    gapRatios[d] = ratio;
    if (ratio >= 0.85 && ratio <= 1.35) {
      const distFromPeak = Math.abs(ratio - 1.1);
      rawW2[d] = 1 - distFromPeak * 0.25;
    } else if (ratio < 0.85) {
      rawW2[d] = clamp01(0.35 + ratio / 0.85 * 0.55);
    } else if (ratio <= 2) {
      const t = (ratio - 1.35) / 0.65;
      rawW2[d] = clamp01(0.92 - t * 0.35);
    } else {
      const excess = ratio - 2;
      rawW2[d] = clamp01(0.57 * Math.exp(-excess * 0.65));
    }
  }
  const normW2 = minMaxNormalize(rawW2);
  const transMatrix = Array.from({ length: 10 }, () => new Array(10).fill(0.5));
  const rowSums = new Array(10).fill(5);
  for (let i = 1; i < N; i++) {
    const prevPair = tensPairs[i - 1];
    const currPair = tensPairs[i];
    for (const px of prevPair) {
      for (const cy of currPair) {
        transMatrix[px][cy] += 1;
        rowSums[px] += 1;
      }
    }
  }
  const transitionProbs = new Array(10).fill(0.1);
  if (latestTensPair) {
    const [lpTop, lpBot] = latestTensPair;
    for (let d = 0; d < 10; d++) {
      const pFromTop = transMatrix[lpTop][d] / Math.max(1e-9, rowSums[lpTop]);
      const pFromBot = transMatrix[lpBot][d] / Math.max(1e-9, rowSums[lpBot]);
      const mirrorBonus = (transMatrix[9 - lpTop][d] / Math.max(1e-9, rowSums[9 - lpTop]) + transMatrix[9 - lpBot][d] / Math.max(1e-9, rowSums[9 - lpBot])) * 0.5;
      transitionProbs[d] = (pFromTop + pFromBot) * 0.5 * 0.85 + mirrorBonus * 0.15;
    }
  }
  const normW3 = minMaxNormalize(transitionProbs);
  const targetDow = dayProfile.dayIndex;
  const dowHits = new Array(10).fill(0);
  let dowSlots = 0;
  for (let i = 0; i < N; i++) {
    const dIso = validDrawsAsc[i].drawDate;
    const dProfile = getDayProfileFromIsoV3(dIso);
    if (dProfile.dayIndex === targetDow) {
      dowHits[tensPairs[i][0]] += 1;
      dowHits[tensPairs[i][1]] += 1;
      dowSlots += 2;
    }
  }
  const empiricalDayRates = dowHits.map((h) => dowSlots > 0 ? h / dowSlots : 0.1);
  const traditionalPowerSet = new Set(dayProfile.auspiciousDigits);
  let rawW4 = new Array(10).fill(0.5);
  if (config.dayFactorEnabled) {
    if (config.dayFactorMode === "empirical") {
      rawW4 = empiricalDayRates.map((rate) => rate);
    } else {
      rawW4 = Array.from({ length: 10 }, (_, d) => {
        if (traditionalPowerSet.has(d)) return 1;
        const mirrorDigit = 9 - d;
        if (traditionalPowerSet.has(mirrorDigit)) return 0.45;
        return 0.15;
      });
    }
  }
  const normW4 = config.dayFactorEnabled ? minMaxNormalize(rawW4) : new Array(10).fill(0);
  const isOverheatedFlags = new Array(10).fill(false);
  const overheatedPenalties = new Array(10).fill(0);
  const overheatedDigits = [];
  if (N >= 2) {
    const last1 = tensPairs[N - 1];
    const last2 = tensPairs[N - 2];
    for (let d = 0; d < 10; d++) {
      const hitLast1 = last1[0] === d || last1[1] === d;
      const hitLast2 = last2[0] === d || last2[1] === d;
      if (hitLast1 && hitLast2) {
        isOverheatedFlags[d] = true;
        overheatedPenalties[d] = -OVERHEATED_PENALTY;
        overheatedDigits.push(d);
      }
    }
  }
  const rawComposites = [];
  for (let d = 0; d < 10; d++) {
    const comp = effectiveWeights.w1 * normW1[d] + effectiveWeights.w2 * normW2[d] + effectiveWeights.w3 * normW3[d] + effectiveWeights.w4 * normW4[d] + overheatedPenalties[d];
    rawComposites.push(comp);
  }
  const calibratedScores = rawComposites.map((rc) => Math.round(clamp01(rc) * 1e3) / 1e3);
  const unsortedItems = Array.from({ length: 10 }, (_, d) => ({
    digit: d,
    label: `${d}x`,
    finalScore: calibratedScores[d],
    rawComposite: Math.round(rawComposites[d] * 1e3) / 1e3,
    w1MomentumScore: Math.round(normW1[d] * 1e3) / 1e3,
    w2GapReversionScore: Math.round(normW2[d] * 1e3) / 1e3,
    w3MarkovScore: Math.round(normW3[d] * 1e3) / 1e3,
    w4DayFactorScore: Math.round(normW4[d] * 1e3) / 1e3,
    recent30Hits: recent30Hits[d],
    totalHits: totalHits[d],
    currentGap: currentGaps[d],
    avgGap: Math.round(avgGaps[d] * 100) / 100,
    gapRatio: Math.round(gapRatios[d] * 100) / 100,
    transitionFromLatestProb: Math.round(transitionProbs[d] * 1e4) / 100,
    // %
    empiricalDayRate: Math.round(empiricalDayRates[d] * 1e3) / 10,
    // %
    isTraditionalPowerDigit: traditionalPowerSet.has(d),
    isOverheated: isOverheatedFlags[d],
    overheatedPenalty: overheatedPenalties[d],
    isTop1: false,
    isTop2: false,
    rank: 0
  }));
  const ranked = [...unsortedItems].sort((a, b) => {
    if (b.finalScore !== a.finalScore) return b.finalScore - a.finalScore;
    if (b.rawComposite !== a.rawComposite) return b.rawComposite - a.rawComposite;
    return a.digit - b.digit;
  });
  ranked.forEach((item, idx) => {
    item.rank = idx + 1;
    item.isTop1 = idx === 0;
    item.isTop2 = idx === 1;
  });
  const top1 = ranked[0];
  const top2 = ranked[1];
  const top5 = ranked[4] || ranked[ranked.length - 1];
  const s1 = top1.finalScore;
  const s2 = top2.finalScore;
  const s5 = top5.finalScore;
  const top5Spread = Math.round((s1 - s5) * 1e3) / 1e3;
  const top1Top2Gap = Math.round((s1 - s2) * 1e3) / 1e3;
  const twinGuard = evaluateTwinAnomalyGuard(validDrawsAsc);
  const baseGreenThreshold = config.customGreenThreshold ?? DEFAULT_GREEN_BASE_THRESHOLD;
  const greenThreshold = Math.round(clamp01(baseGreenThreshold + twinGuard.thresholdAdjustment) * 1e3) / 1e3;
  const singleProfitThreshold = Math.round(
    clamp01(config.customSingleProfitThreshold ?? Math.max(DEFAULT_SINGLE_PROFIT_THRESHOLD, baseGreenThreshold + 0.06)) * 1e3
  ) / 1e3;
  const isSingleProfit = s1 >= singleProfitThreshold && top1Top2Gap >= 0.08;
  const shadowDigits = isSingleProfit ? [top1.digit] : [top1.digit, top2.digit];
  let riskZone = "GREEN";
  let riskLabel = "\u{1F7E2} \u0E42\u0E0B\u0E19\u0E40\u0E02\u0E35\u0E22\u0E27 (PLAY)";
  let riskReason = "";
  let shouldMaskNumbers = false;
  let betPlan = { mode: "NONE", recommendedDigits: [], digitCount: 0, costBaht: 0, strategyLabel: "\u0E07\u0E14\u0E41\u0E19\u0E30\u0E19\u0E33\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02" };
  if (circuitState.inRedZone || circuitState.consecutivePlayMisses >= CIRCUIT_BREAKER_LIMIT) {
    riskZone = "RED";
    const breakerLimit = CIRCUIT_BREAKER_LIMIT;
    const consecutiveMisses = Math.max(breakerLimit, circuitState.consecutivePlayMisses);
    riskLabel = `\u{1F534} COOL-DOWN (\u0E1E\u0E31\u0E01\u0E14\u0E39\u0E40\u0E0A\u0E34\u0E07 - \u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E01\u0E31\u0E19 ${consecutiveMisses} \u0E23\u0E2D\u0E1A / \u0E40\u0E01\u0E13\u0E11\u0E4C ${breakerLimit} \u0E23\u0E2D\u0E1A)`;
    riskReason = `\u0E23\u0E2D\u0E1A PLAY \u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E19\u0E04\u0E23\u0E1A ${consecutiveMisses} \u0E23\u0E2D\u0E1A (\u0E40\u0E01\u0E13\u0E11\u0E4C ${breakerLimit} \u0E23\u0E2D\u0E1A) \u2014 \u0E23\u0E30\u0E1A\u0E1A\u0E01\u0E33\u0E25\u0E31\u0E07\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E1C\u0E25\u0E40\u0E1A\u0E37\u0E49\u0E2D\u0E07\u0E2B\u0E25\u0E31\u0E07 (Shadow Simulation) \u0E41\u0E25\u0E30\u0E08\u0E30\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E40\u0E02\u0E49\u0E32\u0E40\u0E1B\u0E49\u0E32\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 1 \u0E23\u0E2D\u0E1A`;
    shouldMaskNumbers = true;
    circuitState.inRedZone = true;
    circuitState.shadowActive = true;
    betPlan = {
      mode: "NONE",
      recommendedDigits: [],
      digitCount: 0,
      costBaht: 0,
      strategyLabel: "\u0E1E\u0E31\u0E01\u0E14\u0E39\u0E40\u0E0A\u0E34\u0E07 (\u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14)"
    };
  } else {
    const belowThreshold = s1 < greenThreshold;
    const flatDistribution = top5Spread < 0.06;
    const cautionThreshold = Math.round(Math.min(0.95, Math.max(singleProfitThreshold + 0.01, baseGreenThreshold + 0.07)) * 100) / 100;
    const cautionAfterOneMiss = circuitState.consecutivePlayMisses === 1 && s1 < cautionThreshold;
    if (belowThreshold || flatDistribution || cautionAfterOneMiss) {
      riskZone = "YELLOW";
      riskLabel = "\u{1F7E1} \u0E42\u0E0B\u0E19\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E07 (WATCH - \u0E2A\u0E31\u0E0D\u0E0D\u0E32\u0E13\u0E01\u0E49\u0E33\u0E01\u0E36\u0E48\u0E07)";
      const reasons = [];
      if (belowThreshold) {
        reasons.push(
          `\u0E04\u0E30\u0E41\u0E19\u0E19 Top1 (${s1.toFixed(3)}) \u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E40\u0E01\u0E13\u0E11\u0E4C\u0E02\u0E31\u0E49\u0E19\u0E15\u0E48\u0E33 ${greenThreshold.toFixed(2)}${twinGuard.isActive ? " (Twin Guard +0.05)" : ""}`
        );
      }
      if (flatDistribution) {
        reasons.push(`\u0E04\u0E30\u0E41\u0E19\u0E19\u0E41\u0E1A\u0E19\u0E23\u0E32\u0E1A\u0E40\u0E01\u0E34\u0E19\u0E44\u0E1B (\u0E1C\u0E25\u0E15\u0E48\u0E32\u0E07\u0E2D\u0E31\u0E19\u0E14\u0E31\u0E1A 1\u20135 = ${top5Spread.toFixed(3)} < 0.060)`);
      }
      if (cautionAfterOneMiss) {
        reasons.push(`\u0E42\u0E2B\u0E21\u0E14\u0E23\u0E30\u0E21\u0E31\u0E14\u0E23\u0E30\u0E27\u0E31\u0E07: \u0E23\u0E2D\u0E1A PLAY \u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E40\u0E1E\u0E34\u0E48\u0E07\u0E2B\u0E25\u0E38\u0E14 1 \u0E23\u0E2D\u0E1A \u0E41\u0E25\u0E30\u0E04\u0E30\u0E41\u0E19\u0E19\u0E1B\u0E31\u0E08\u0E08\u0E38\u0E1A\u0E31\u0E19 ${s1.toFixed(3)} < ${cautionThreshold.toFixed(2)}`);
      }
      riskReason = reasons.join(" \u2022 ");
      shouldMaskNumbers = true;
      betPlan = {
        mode: "NONE",
        recommendedDigits: [],
        digitCount: 0,
        costBaht: 0,
        strategyLabel: "\u0E40\u0E1D\u0E49\u0E32\u0E23\u0E30\u0E27\u0E31\u0E07 (\u0E07\u0E14\u0E41\u0E2A\u0E14\u0E07\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E43\u0E19\u0E23\u0E2D\u0E1A\u0E19\u0E35\u0E49)"
      };
    } else {
      riskZone = "GREEN";
      shouldMaskNumbers = false;
      if (isSingleProfit) {
        betPlan = {
          mode: "SINGLE_PROFIT",
          recommendedDigits: [top1.digit],
          digitCount: 1,
          costBaht: 20,
          strategyLabel: "\u0E23\u0E39\u0E14\u0E2B\u0E19\u0E49\u0E32 1 \u0E15\u0E31\u0E27 \u0E1A\u0E19-\u0E25\u0E48\u0E32\u0E07 (\u0E17\u0E38\u0E19 20 \u0E1A.)"
        };
        riskLabel = "\u{1F7E2} \u0E42\u0E0B\u0E19\u0E40\u0E02\u0E35\u0E22\u0E27 (PLAY - \u0E42\u0E2B\u0E21\u0E14\u0E40\u0E19\u0E49\u0E19\u0E01\u0E33\u0E44\u0E23)";
        riskReason = `S1 = ${s1.toFixed(3)} (\u2265 ${singleProfitThreshold.toFixed(2)}) \u0E41\u0E25\u0E30\u0E17\u0E34\u0E49\u0E07\u0E2B\u0E48\u0E32\u0E07\u0E2D\u0E31\u0E19\u0E14\u0E31\u0E1A 2 \u0E2D\u0E22\u0E39\u0E48 ${top1Top2Gap.toFixed(3)} (\u2265 0.080) \u2192 \u0E41\u0E19\u0E30\u0E19\u0E33\u0E40\u0E08\u0E32\u0E30\u0E40\u0E19\u0E49\u0E19 Top1 \u0E15\u0E31\u0E27\u0E40\u0E14\u0E35\u0E22\u0E27`;
      } else {
        betPlan = {
          mode: "DUAL_SAFE",
          recommendedDigits: [top1.digit, top2.digit],
          digitCount: 2,
          costBaht: 40,
          strategyLabel: "\u0E23\u0E39\u0E14\u0E2B\u0E19\u0E49\u0E32 2 \u0E15\u0E31\u0E27 \u0E1A\u0E19-\u0E25\u0E48\u0E32\u0E07 (\u0E17\u0E38\u0E19 40 \u0E1A.)"
        };
        riskLabel = "\u{1F7E2} \u0E42\u0E0B\u0E19\u0E40\u0E02\u0E35\u0E22\u0E27 (PLAY - \u0E42\u0E2B\u0E21\u0E14\u0E40\u0E19\u0E49\u0E19\u0E0A\u0E31\u0E27\u0E23\u0E4C)";
        riskReason = `S1 = ${s1.toFixed(3)} (\u2265 ${greenThreshold.toFixed(2)}) \u0E41\u0E25\u0E30\u0E23\u0E30\u0E22\u0E30\u0E2B\u0E48\u0E32\u0E07\u0E2D\u0E31\u0E19\u0E14\u0E31\u0E1A 1\u20132 = ${top1Top2Gap.toFixed(3)} \u2192 \u0E41\u0E19\u0E30\u0E19\u0E33\u0E23\u0E39\u0E14\u0E2B\u0E19\u0E49\u0E32 2 \u0E15\u0E31\u0E27\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E0A\u0E31\u0E27\u0E23\u0E4C`;
      }
    }
  }
  return {
    targetDateIso,
    dayProfile,
    effectiveWeights,
    configUsed: {
      weights: { ...config.weights },
      dayFactorEnabled: config.dayFactorEnabled,
      dayFactorMode: config.dayFactorMode
    },
    totalHistoryUsed: N,
    latestDrawDate: latestDraw?.drawDate || null,
    latestTensPair,
    latestTop2: latestDraw?.twoDigitsTop || null,
    latestBot2: latestDraw?.twoDigitsBottom || null,
    scores: unsortedItems,
    ranked,
    top1,
    top2,
    top5Spread,
    top1Top2Gap,
    greenThreshold,
    singleProfitThreshold,
    overheatedDigits,
    adaptiveCalibration: null,
    twinGuard,
    riskZone,
    riskLabel,
    riskReason,
    shouldMaskNumbers,
    betPlan,
    shadowDigits,
    confidencePercent: Math.round(clamp01(s1) * 100),
    circuitState
  };
}
function simulateThresholdsOnSteps(steps, greenBase, singleProfitThreshold) {
  let inRed = false;
  let misses = 0;
  let greenRounds = 0;
  let greenHits = 0;
  let yellowRounds = 0;
  let yellowHits = 0;
  let redRounds = 0;
  let redHits = 0;
  let netProfitBaht = 0;
  const cautionThreshold = Math.min(0.95, Math.max(singleProfitThreshold + 0.01, greenBase + 0.07));
  for (const st of steps) {
    const gThresh = clamp01(greenBase + st.twinAdj);
    const isSingle = st.s1 >= singleProfitThreshold && st.top1Top2Gap >= 0.08;
    const digits = isSingle ? [st.top1Digit] : [st.top1Digit, st.top2Digit];
    const hits = (digits.includes(st.actualTopTens) ? 1 : 0) + (digits.includes(st.actualBotTens) ? 1 : 0);
    const isHit = hits > 0;
    if (inRed || misses >= 2) {
      redRounds += 1;
      if (isHit) {
        redHits += 1;
        inRed = false;
        misses = 0;
      } else {
        misses += 1;
        inRed = true;
      }
      continue;
    }
    const below = st.s1 < gThresh;
    const flat = st.top5Spread < 0.06;
    const caution = misses === 1 && st.s1 < cautionThreshold;
    if (below || flat || caution) {
      yellowRounds += 1;
      if (isHit) yellowHits += 1;
      continue;
    }
    greenRounds += 1;
    const cost = isSingle ? 20 : 40;
    netProfitBaht += hits * 90 - cost;
    if (isHit) {
      greenHits += 1;
      misses = 0;
    } else {
      misses += 1;
      if (misses >= 2) inRed = true;
    }
  }
  const pct = (h, t) => t > 0 ? Math.round(h / t * 1e3) / 10 : 0;
  const greenHitRatePercent = pct(greenHits, greenRounds);
  const yellowHitRatePercent = pct(yellowHits, yellowRounds);
  return {
    greenRounds,
    greenHits,
    greenHitRatePercent,
    yellowRounds,
    yellowHits,
    yellowHitRatePercent,
    redRounds,
    redHits,
    netProfitBaht,
    edgeOverYellowPercent: Math.round((greenHitRatePercent - yellowHitRatePercent) * 10) / 10
  };
}
function calibrateAdaptiveThresholdsV3(drawsInput, config = DEFAULT_TENS_CONFIG_V3, windowSize = 200) {
  const validAsc = sortDrawsAscending(drawsInput).filter((d) => extractTensPair(d) !== null);
  const minTrainingHistory = 10;
  const testedDraws = Math.max(0, Math.min(windowSize, validAsc.length - minTrainingHistory));
  const startIndex = validAsc.length - testedDraws;
  const steps = [];
  for (let t = startIndex; t < validAsc.length; t++) {
    const pastOnly = validAsc.slice(0, t);
    const target = validAsc[t];
    const [actualTopTens, actualBotTens] = extractTensPair(target);
    const pred = computeTensDigitV3Scores(pastOnly, target.drawDate, {
      ...config,
      customGreenThreshold: DEFAULT_GREEN_BASE_THRESHOLD,
      customSingleProfitThreshold: DEFAULT_SINGLE_PROFIT_THRESHOLD
    }, void 0, true);
    steps.push({
      actualTopTens,
      actualBotTens,
      s1: pred.top1.finalScore,
      s2: pred.top2.finalScore,
      top1Digit: pred.top1.digit,
      top2Digit: pred.top2.digit,
      top5Spread: pred.top5Spread,
      top1Top2Gap: pred.top1Top2Gap,
      twinAdj: pred.twinGuard.thresholdAdjustment
    });
  }
  const allCandidates = [];
  for (let g = 46; g <= 84; g += 2) {
    const greenBase = g / 100;
    const singleProfit = Math.round(Math.min(0.92, greenBase + 0.06) * 100) / 100;
    const sim = simulateThresholdsOnSteps(steps, greenBase, singleProfit);
    allCandidates.push({ greenBase, singleProfit, sim });
  }
  const qualifying = allCandidates.filter(
    (c) => c.sim.greenRounds >= 4 && c.sim.yellowRounds >= 4 && c.sim.edgeOverYellowPercent >= MIN_ANTI_INVERSION_EDGE_PERCENT
  );
  let chosen;
  let meetsRule = false;
  if (qualifying.length > 0) {
    meetsRule = true;
    qualifying.sort((a, b) => {
      if (b.sim.netProfitBaht !== a.sim.netProfitBaht) return b.sim.netProfitBaht - a.sim.netProfitBaht;
      if (b.sim.edgeOverYellowPercent !== a.sim.edgeOverYellowPercent) {
        return b.sim.edgeOverYellowPercent - a.sim.edgeOverYellowPercent;
      }
      return b.sim.greenHitRatePercent - a.sim.greenHitRatePercent;
    });
    chosen = qualifying[0];
  } else {
    const viable = allCandidates.filter((c) => c.sim.greenRounds >= 3 && c.sim.yellowRounds >= 3);
    const pool = viable.length > 0 ? viable : allCandidates;
    pool.sort((a, b) => {
      if (b.sim.edgeOverYellowPercent !== a.sim.edgeOverYellowPercent) {
        return b.sim.edgeOverYellowPercent - a.sim.edgeOverYellowPercent;
      }
      return b.sim.netProfitBaht - a.sim.netProfitBaht;
    });
    chosen = pool[0] || {
      greenBase: DEFAULT_GREEN_BASE_THRESHOLD,
      singleProfit: DEFAULT_SINGLE_PROFIT_THRESHOLD,
      sim: simulateThresholdsOnSteps(steps, DEFAULT_GREEN_BASE_THRESHOLD, DEFAULT_SINGLE_PROFIT_THRESHOLD)
    };
  }
  return {
    enabled: true,
    greenBaseThreshold: chosen.greenBase,
    singleProfitThreshold: chosen.singleProfit,
    greenHitRatePercent: chosen.sim.greenHitRatePercent,
    yellowShadowHitRatePercent: chosen.sim.yellowHitRatePercent,
    edgeOverYellowPercent: chosen.sim.edgeOverYellowPercent,
    greenRounds: chosen.sim.greenRounds,
    yellowRounds: chosen.sim.yellowRounds,
    redRounds: chosen.sim.redRounds,
    netProfitBaht: chosen.sim.netProfitBaht,
    meetsMin5PercentRule: meetsRule,
    candidatesTested: allCandidates.length,
    qualifyingCount: qualifying.length
  };
}
function runTensDigitV3Backtest(drawsInput, config = DEFAULT_TENS_CONFIG_V3, windowSize = 200, precomputedCalibration) {
  const validAsc = sortDrawsAscending(drawsInput).filter((d) => extractTensPair(d) !== null);
  const minTrainingHistory = 10;
  const testedDraws = Math.max(0, Math.min(windowSize, validAsc.length - minTrainingHistory));
  const startIndex = validAsc.length - testedDraws;
  const useAdaptive = config.adaptiveCalibrationEnabled !== false && config.customGreenThreshold === void 0;
  const calibration = precomputedCalibration !== void 0 ? precomputedCalibration : useAdaptive ? calibrateAdaptiveThresholdsV3(validAsc, config, windowSize) : null;
  const runConfig = {
    ...config,
    customGreenThreshold: calibration ? calibration.greenBaseThreshold : config.customGreenThreshold ?? DEFAULT_GREEN_BASE_THRESHOLD,
    customSingleProfitThreshold: calibration ? calibration.singleProfitThreshold : config.customSingleProfitThreshold ?? DEFAULT_SINGLE_PROFIT_THRESHOLD
  };
  const circuitState = createInitialCircuitState();
  const historyLog = [];
  let playRounds = 0;
  let yellowRounds = 0;
  let yellowShadowHits = 0;
  let redRounds = 0;
  let redShadowHits = 0;
  let hitRounds = 0;
  let totalCostBaht = 0;
  let totalPayoutBaht = 0;
  let cumulativeProfitBaht = 0;
  let maxConsecutiveMisses = 0;
  let currentPlayMissStreak = 0;
  let circuitBreakerTriggers = 0;
  let estimatedCapitalSavedBaht = 0;
  let singleProfitRounds = 0;
  let dualSafeRounds = 0;
  for (let t = startIndex; t < validAsc.length; t++) {
    const pastOnly = validAsc.slice(0, t);
    const targetDraw = validAsc[t];
    const [actualTopTens, actualBotTens] = extractTensPair(targetDraw);
    const pred = computeTensDigitV3Scores(pastOnly, targetDraw.drawDate, runConfig, circuitState, true);
    let isPlayRound = false;
    let isHit = false;
    let isShadowHit = false;
    let hitsCount = 0;
    let costBaht = 0;
    let payoutBaht = 0;
    let triggeredRedHere = false;
    let unlockedRedHere = false;
    const countTensHits = (digits) => {
      let c = 0;
      if (digits.includes(actualTopTens)) c += 1;
      if (digits.includes(actualBotTens)) c += 1;
      return c;
    };
    if (pred.riskZone === "RED") {
      redRounds += 1;
      const shadowHits = countTensHits(pred.shadowDigits);
      isShadowHit = shadowHits > 0;
      if (isShadowHit) redShadowHits += 1;
      const hypCost = pred.shadowDigits.length === 1 ? 20 : 40;
      const hypPayout = shadowHits * 90;
      if (hypPayout < hypCost) {
        estimatedCapitalSavedBaht += hypCost - hypPayout;
        circuitState.estimatedCapitalSaved += hypCost - hypPayout;
      }
      if (isShadowHit) {
        circuitState.inRedZone = false;
        circuitState.shadowActive = false;
        circuitState.shadowHitSinceRed = true;
        circuitState.consecutivePlayMisses = 0;
        circuitState.lastUnlockDate = targetDraw.drawDate;
        currentPlayMissStreak = 0;
        unlockedRedHere = true;
      } else {
        circuitState.consecutivePlayMisses += 1;
        circuitState.shadowActive = true;
      }
    } else if (pred.riskZone === "YELLOW") {
      yellowRounds += 1;
      const shadowHits = countTensHits(pred.shadowDigits);
      isShadowHit = shadowHits > 0;
      if (isShadowHit) yellowShadowHits += 1;
    } else {
      isPlayRound = true;
      playRounds += 1;
      const chosen = pred.betPlan.recommendedDigits;
      costBaht = pred.betPlan.costBaht;
      if (pred.betPlan.mode === "SINGLE_PROFIT") singleProfitRounds += 1;
      else if (pred.betPlan.mode === "DUAL_SAFE") dualSafeRounds += 1;
      hitsCount = countTensHits(chosen);
      payoutBaht = hitsCount * 90;
      isHit = hitsCount > 0;
      totalCostBaht += costBaht;
      totalPayoutBaht += payoutBaht;
      const roundNet = payoutBaht - costBaht;
      cumulativeProfitBaht += roundNet;
      circuitState.lastPlayDrawDate = targetDraw.drawDate;
      if (isHit) {
        hitRounds += 1;
        circuitState.lastPlayOutcome = "hit";
        circuitState.consecutivePlayMisses = 0;
        currentPlayMissStreak = 0;
      } else {
        circuitState.lastPlayOutcome = "miss";
        circuitState.consecutivePlayMisses += 1;
        currentPlayMissStreak += 1;
        if (currentPlayMissStreak > maxConsecutiveMisses) {
          maxConsecutiveMisses = currentPlayMissStreak;
        }
        if (circuitState.consecutivePlayMisses >= 2) {
          circuitState.inRedZone = true;
          circuitState.shadowActive = true;
          circuitState.shadowHitSinceRed = false;
          circuitState.lastRedTriggerDate = targetDraw.drawDate;
          circuitState.totalTriggers += 1;
          circuitBreakerTriggers += 1;
          triggeredRedHere = true;
        }
      }
    }
    historyLog.unshift({
      drawDate: targetDraw.drawDate,
      drawDateThai: targetDraw.drawDateThai,
      dayThai: pred.dayProfile.dayThai,
      actualTop2: targetDraw.twoDigitsTop,
      actualBot2: targetDraw.twoDigitsBottom,
      actualTopTens,
      actualBotTens,
      top1Digit: pred.top1.digit,
      top2Digit: pred.top2.digit,
      top1Score: pred.top1.finalScore,
      top2Score: pred.top2.finalScore,
      top5Spread: pred.top5Spread,
      twinGuardActive: pred.twinGuard.isActive,
      twinDoubleCount: pred.twinGuard.doubleCount,
      riskZone: pred.riskZone,
      betMode: pred.betPlan.mode,
      betDigits: isPlayRound ? [...pred.betPlan.recommendedDigits] : [],
      costBaht,
      payoutBaht,
      netProfitBaht: payoutBaht - costBaht,
      hitsCount,
      isPlayRound,
      isHit,
      isShadowHit,
      consecutivePlayMissesAfter: circuitState.consecutivePlayMisses,
      inRedZoneAfter: circuitState.inRedZone,
      triggeredRedHere,
      unlockedRedHere,
      historyUsed: pastOnly.length,
      cumulativeProfitBaht
    });
  }
  const pct = (h, t) => t > 0 ? Math.round(h / t * 1e3) / 10 : 0;
  const netProfitBaht = totalPayoutBaht - totalCostBaht;
  const hitRatePercent = pct(hitRounds, playRounds);
  const yellowHitRatePercent = pct(yellowShadowHits, yellowRounds);
  const redHitRatePercent = pct(redShadowHits, redRounds);
  const greenMinusYellowPercent = Math.round((hitRatePercent - yellowHitRatePercent) * 10) / 10;
  const roiPercent = totalCostBaht > 0 ? Math.round(netProfitBaht / totalCostBaht * 1e3) / 10 : 0;
  const zoneAudit = {
    green: {
      zone: "GREEN",
      label: "\u{1F7E2} \u0E42\u0E0B\u0E19\u0E40\u0E02\u0E35\u0E22\u0E27 (PLAY)",
      isShadow: false,
      totalRounds: playRounds,
      hitRounds,
      hitRatePercent
    },
    yellow: {
      zone: "YELLOW",
      label: "\u{1F7E1} \u0E42\u0E0B\u0E19\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E07 (Shadow Test)",
      isShadow: true,
      totalRounds: yellowRounds,
      hitRounds: yellowShadowHits,
      hitRatePercent: yellowHitRatePercent
    },
    red: {
      zone: "RED",
      label: "\u{1F534} \u0E42\u0E0B\u0E19\u0E41\u0E14\u0E07 (Shadow Test)",
      isShadow: true,
      totalRounds: redRounds,
      hitRounds: redShadowHits,
      hitRatePercent: redHitRatePercent
    },
    greenMinusYellowPercent,
    antiInversionPassed: playRounds > 0 && yellowRounds > 0 && greenMinusYellowPercent >= MIN_ANTI_INVERSION_EDGE_PERCENT
  };
  return {
    testedDraws,
    playRounds,
    yellowRounds,
    redRounds,
    hitRounds,
    hitRatePercent,
    totalCostBaht,
    totalPayoutBaht,
    netProfitBaht,
    roiPercent,
    maxConsecutiveMisses,
    currentPlayMissStreak,
    circuitBreakerTriggers,
    estimatedCapitalSavedBaht,
    singleProfitRounds,
    dualSafeRounds,
    greenThresholdUsed: runConfig.customGreenThreshold ?? DEFAULT_GREEN_BASE_THRESHOLD,
    singleProfitThresholdUsed: runConfig.customSingleProfitThreshold ?? DEFAULT_SINGLE_PROFIT_THRESHOLD,
    adaptiveCalibration: calibration,
    zoneAudit,
    finalCircuitState: { ...circuitState },
    historyLog
  };
}
function computeLiveMarketV3Report(drawsInput, lotteryType, targetDateIso, targetDateThai, config = DEFAULT_TENS_CONFIG_V3, windowSize = 200) {
  const backtest200 = runTensDigitV3Backtest(drawsInput, config, windowSize);
  const liveConfig = {
    ...config,
    customGreenThreshold: backtest200.greenThresholdUsed,
    customSingleProfitThreshold: backtest200.singleProfitThresholdUsed
  };
  const report = computeTensDigitV3Scores(drawsInput, targetDateIso, liveConfig, backtest200.finalCircuitState);
  report.adaptiveCalibration = backtest200.adaptiveCalibration;
  return {
    lotteryType,
    targetDateIso,
    targetDateThai,
    report,
    backtest200
  };
}
function sanitizeTelegramPlainText(input) {
  return String(input ?? "").replace(/</g, "").replace(/>/g, "");
}
function sanitizeTelegramHtmlMessage(rawMessage) {
  const allowedTagPattern = /<\/?(b|i|code|pre|strong|em|u|s)>/gi;
  const placeholders = [];
  const tokenized = String(rawMessage ?? "").replace(allowedTagPattern, (match) => {
    const idx = placeholders.push(match) - 1;
    return `__TG_TAG_${idx}__`;
  });
  const stripped = tokenized.replace(/</g, "").replace(/>/g, "");
  return stripped.replace(/__TG_TAG_(\d+)__/g, (_m, idxStr) => placeholders[Number(idxStr)] || "");
}
function normalizeDrawTimeLabel(rawLabel) {
  const cleaned = sanitizeTelegramPlainText(rawLabel || "").trim();
  return cleaned.replace(/\s*น\.\s*$/, "").trim();
}
function buildV3TelegramMessage(lotteryType, drawDateThai, report) {
  const cfg = LOTTERY_CONFIGS[lotteryType];
  const marketName = sanitizeTelegramPlainText(cfg.name);
  const safeDate = sanitizeTelegramPlainText(drawDateThai);
  const drawTime = normalizeDrawTimeLabel(cfg.drawTimeLabel);
  const headerLines = `${cfg.flag} ${marketName}
\u{1F4C5} ${safeDate} \u2022 \u0E40\u0E27\u0E25\u0E32 ${drawTime} \u0E19.`;
  if (report.riskZone === "RED") {
    const breakerLimit = CIRCUIT_BREAKER_LIMIT;
    const consecutiveMisses = Math.max(breakerLimit, report.circuitState.consecutivePlayMisses);
    return sanitizeTelegramPlainText(
      `${headerLines}
\u{1F534} \u0E2A\u0E16\u0E32\u0E19\u0E30: COOL-DOWN (\u0E1E\u0E31\u0E01\u0E14\u0E39\u0E40\u0E0A\u0E34\u0E07 - \u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E01\u0E31\u0E19 ${consecutiveMisses} \u0E23\u0E2D\u0E1A / \u0E40\u0E01\u0E13\u0E11\u0E4C ${breakerLimit} \u0E23\u0E2D\u0E1A)
\u23F8\uFE0F \u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27 \u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07\u0E08\u0E32\u0E01\u0E23\u0E2D\u0E1A PLAY \u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E19\u0E04\u0E23\u0E1A ${consecutiveMisses} \u0E23\u0E2D\u0E1A \u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E30\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E1C\u0E25\u0E40\u0E1A\u0E37\u0E49\u0E2D\u0E07\u0E2B\u0E25\u0E31\u0E07\u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E23\u0E2D\u0E1A PLAY \u0E08\u0E30\u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E40\u0E02\u0E49\u0E32\u0E40\u0E1B\u0E49\u0E32\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 1 \u0E23\u0E2D\u0E1A \u0E08\u0E36\u0E07\u0E08\u0E30\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E15\u0E32\u0E21\u0E1B\u0E01\u0E15\u0E34`
    );
  }
  if (report.riskZone === "YELLOW") {
    return sanitizeTelegramPlainText(
      `${headerLines}
\u{1F7E1} \u0E2A\u0E16\u0E32\u0E19\u0E30: WATCH (\u0E2A\u0E31\u0E0D\u0E0D\u0E32\u0E13\u0E01\u0E49\u0E33\u0E01\u0E36\u0E48\u0E07)
\u26A0\uFE0F \u0E07\u0E14\u0E41\u0E2A\u0E14\u0E07\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E43\u0E19\u0E23\u0E2D\u0E1A\u0E19\u0E35\u0E49\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E23\u0E31\u0E01\u0E29\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E15\u0E31\u0E01`
    );
  }
  const digitsStr = report.betPlan.recommendedDigits.join(", ");
  const digitCount = report.betPlan.digitCount;
  const cost = report.betPlan.costBaht;
  return sanitizeTelegramPlainText(
    `${headerLines}
\u{1F7E2} \u0E2A\u0E16\u0E32\u0E19\u0E30: PLAY (\u0E04\u0E27\u0E32\u0E21\u0E21\u0E31\u0E48\u0E19\u0E43\u0E08 ${report.confidencePercent}%)
\u{1F3AF} \u0E01\u0E25\u0E22\u0E38\u0E17\u0E18\u0E4C: \u0E23\u0E39\u0E14\u0E2B\u0E19\u0E49\u0E32 ${digitCount} \u0E15\u0E31\u0E27 \u0E1A\u0E19-\u0E25\u0E48\u0E32\u0E07 (\u0E17\u0E38\u0E19 ${cost} \u0E1A.)
\u{1F525} \u0E40\u0E25\u0E02\u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E34\u0E1A\u0E40\u0E14\u0E48\u0E19: ${digitsStr}`
  );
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
  gsb: ".custom_draws_gsb.json",
  ...Object.fromEntries(
    STOCK_LOTTERY_TYPES.map((lt) => [lt, `.custom_draws_${lt}.json`])
  )
};
var ALL_LOTTERY_SET = new Set(ALL_LOTTERY_TYPES);
function resolveLotteryType(raw) {
  const s = String(raw || "").toLowerCase().trim();
  if (ALL_LOTTERY_SET.has(s)) return s;
  return "lao";
}
function getBaseDrawsByType(type) {
  if (type === "hanoi") return HANOI_HISTORICAL_DRAWS;
  if (type === "malay") return MALAY_HISTORICAL_DRAWS;
  if (type === "thai") return THAI_HISTORICAL_DRAWS;
  if (type === "baac") return BAAC_HISTORICAL_DRAWS;
  if (type === "gsb") return GSB_HISTORICAL_DRAWS;
  if (isStockLottery(type)) return STOCK_HISTORICAL_DRAWS[type] || [];
  return HISTORICAL_DRAWS;
}
function loadCustomDrawsByType(type) {
  const parsed = readJsonFile(CUSTOM_DRAWS_FILENAMES[type]);
  return Array.isArray(parsed) ? parsed : [];
}
function saveCustomDrawsByType(type, draws) {
  writeJsonFile(CUSTOM_DRAWS_FILENAMES[type], draws);
}
var customDrawsMap = Object.fromEntries(
  ALL_LOTTERY_TYPES.map((lt) => [lt, loadCustomDrawsByType(lt)])
);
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
  gsb: "\u0E01\u0E23\u0E38\u0E07\u0E40\u0E17\u0E1E\u0E18\u0E38\u0E23\u0E01\u0E34\u0E08 / \u0E1C\u0E25\u0E2A\u0E25\u0E32\u0E01\u0E2D\u0E2D\u0E21\u0E2A\u0E34\u0E19\u0E1E\u0E34\u0E40\u0E28\u0E29",
  ...Object.fromEntries(
    STOCK_LOTTERY_TYPES.map((lt) => {
      const cfg = LOTTERY_CONFIGS[lt];
      const label = lt === "stock_russia" ? "MOEX ISS Official (IMOEX)" : cfg.stockSession === "morning" ? `Yahoo Finance (${cfg.stockSymbol} \u0E23\u0E2D\u0E1A\u0E40\u0E0A\u0E49\u0E32 ${cfg.stockCutoffHm})` : `Yahoo Finance (${cfg.stockSymbol})`;
      return [lt, label];
    })
  )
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
var liveSyncState = Object.fromEntries(
  ALL_LOTTERY_TYPES.map((lt) => [lt, createInitialLiveSyncState(lt)])
);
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
          const preserveVerifiedStockBase = type === "stock_thai" && Boolean(existingBase) && !existingCustom && !wasPartial;
          const replacesBaseSeed = !existingCustom && numbersDiffer && !preserveVerifiedStockBase;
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
  const results = [];
  const batchSize = 5;
  for (let i = 0; i < types.length; i += batchSize) {
    const chunk = types.slice(i, i + batchSize);
    const chunkRes = await Promise.all(chunk.map((lt) => syncLotteryFromLiveSource(lt, options)));
    results.push(...chunkRes);
  }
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
  },
  ...Object.fromEntries(
    STOCK_LOTTERY_TYPES.map((lt) => {
      const cfg = LOTTERY_CONFIGS[lt];
      const startMin = (cfg.drawHour * 60 + cfg.drawMinute + 15) % (24 * 60);
      const endMin = Math.min(23 * 60 + 55, startMin + 180);
      const startHH = String(Math.floor(startMin / 60)).padStart(2, "0");
      const startMM = String(startMin % 60).padStart(2, "0");
      return [
        lt,
        {
          startMin: lt === "stock_dowjones" ? 4 * 60 + 15 : startMin,
          endMin: lt === "stock_dowjones" ? 8 * 60 + 0 : endMin,
          cronTimeBkk: `${lt === "stock_dowjones" ? "04:15" : `${startHH}:${startMM}`} \u0E19. (${cfg.drawDays.includes(0) ? "\u0E2D\u0E32\u2013\u0E1E\u0E24" : "\u0E08\u2013\u0E28"})`,
          scheduleNote: `${cfg.name} (\u0E2D\u0E2D\u0E01 ${cfg.drawTimeLabel})`
        }
      ];
    })
  )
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
  if (parsed) return { pauseOnRedZone: true, ...parsed };
  return {
    pageId: "",
    pageName: "\u0E40\u0E1E\u0E08\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 AI \u0E21\u0E2B\u0E32\u0E40\u0E2E\u0E07",
    pageAccessToken: "",
    autoPostEnabled: true,
    pauseOnRedZone: true,
    daysAhead: 5,
    postingTime: "09:30",
    includeImageCard: true,
    status: "disconnected"
  };
}
function saveConfig(cfg) {
  writeJsonFile(CONFIG_FILENAME, cfg);
}
var V3_CONFIGS_FILENAME = ".v3_market_configs.json";
function loadV3MarketConfigs() {
  const parsed = readJsonFile(V3_CONFIGS_FILENAME);
  return parsed && typeof parsed === "object" ? parsed : {};
}
function saveV3MarketConfigs(map) {
  writeJsonFile(V3_CONFIGS_FILENAME, map);
}
var v3MarketConfigs = loadV3MarketConfigs();
function getV3ConfigForMarket(lt) {
  return v3MarketConfigs[lt] || DEFAULT_TENS_CONFIG_V3;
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
      content: isCoolDown ? (() => {
        const breakerLimit = single19.circuitBreaker?.missThreshold ?? CIRCUIT_BREAKER_LIMIT;
        const consecutiveMisses = Math.max(breakerLimit, single19.circuitBreaker?.consecutivePlayMisses ?? breakerLimit);
        return `\u{1F1F1}\u{1F1E6} \u0E1B\u0E23\u0E30\u0E01\u0E32\u0E28\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27\u0E1E\u0E31\u0E12\u0E19\u0E32 \u0E1B\u0E23\u0E30\u0E08\u0E33${upcoming.drawDateThai} \u{1F1F1}\u{1F1E6}
\u{1F534} \u0E2A\u0E16\u0E32\u0E19\u0E30: COOL-DOWN (\u0E1E\u0E31\u0E01\u0E14\u0E39\u0E40\u0E0A\u0E34\u0E07 - \u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E01\u0E31\u0E19 ${consecutiveMisses} \u0E23\u0E2D\u0E1A / \u0E40\u0E01\u0E13\u0E11\u0E4C ${breakerLimit} \u0E23\u0E2D\u0E1A)
\u23F8\uFE0F \u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27 \u0E40\u0E19\u0E37\u0E48\u0E2D\u0E07\u0E08\u0E32\u0E01\u0E23\u0E2D\u0E1A PLAY \u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E19\u0E04\u0E23\u0E1A ${consecutiveMisses} \u0E23\u0E2D\u0E1A \u0E41\u0E25\u0E30\u0E01\u0E33\u0E25\u0E31\u0E07\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E1C\u0E25\u0E40\u0E1A\u0E37\u0E49\u0E2D\u0E07\u0E2B\u0E25\u0E31\u0E07\u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E08\u0E30\u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E40\u0E02\u0E49\u0E32\u0E40\u0E1B\u0E49\u0E32\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 1 \u0E23\u0E2D\u0E1A
#\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 #\u0E2B\u0E27\u0E22\u0E1E\u0E31\u0E12\u0E19\u0E32 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27`;
      })() : `\u{1F1F1}\u{1F1E6} \u0E2A\u0E23\u0E38\u0E1B\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27\u0E1E\u0E31\u0E12\u0E19\u0E32 \u0E1B\u0E23\u0E30\u0E08\u0E33${upcoming.drawDateThai} \u{1F1F1}\u{1F1E6}
(Scoring Engine V3 \u0E23\u0E39\u0E14\u0E2B\u0E19\u0E49\u0E32 (\u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E34\u0E1A) \u0E1A\u0E19-\u0E25\u0E48\u0E32\u0E07 \u2022 ${single19.signalActionLabel})

\u{1F525} \u3010 \u0E23\u0E39\u0E14\u0E2B\u0E19\u0E49\u0E32 (\u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E34\u0E1A) \u0E1A\u0E19-\u0E25\u0E48\u0E32\u0E07 \u3011: \u2B50 ${mainD} \u2B50 (1 \u0E15\u0E31\u0E27 \u0E17\u0E38\u0E19 20\u0E3F / 2 \u0E15\u0E31\u0E27 \u0E17\u0E38\u0E19 40\u0E3F \u2022 \u0E08\u0E48\u0E32\u0E22 90\u0E3F/\u0E40\u0E14\u0E49\u0E07)
\u{1F6E1}\uFE0F \u0E15\u0E31\u0E27\u0E01\u0E31\u0E19\u0E23\u0E2D\u0E07: ${secD}

\u{1F3AF} \u0E40\u0E08\u0E32\u0E30 2 \u0E15\u0E31\u0E27\u0E1A\u0E19 (5 \u0E0A\u0E38\u0E14\u0E04\u0E31\u0E14\u0E1E\u0E34\u0E40\u0E28\u0E29): ${top2List.slice(0, 5).join(" - ")}
\u{1F3AF} \u0E40\u0E08\u0E32\u0E30 2 \u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07: ${bot2List.slice(0, 4).join(" - ")}

\u{1F451} \u3010 \u0E1F\u0E31\u0E19\u0E18\u0E07 3 \u0E15\u0E31\u0E27\u0E40\u0E15\u0E47\u0E07 \u0E40\u0E21\u0E47\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27 \u3011:  \u{1F31F} ${conv3D.mainPick} \u{1F31F}
\u{1F48E} \u0E0A\u0E38\u0E14 6 \u0E01\u0E25\u0E31\u0E1A: ${conv3D.permutations6.join(" - ")}

\u{1F6E1}\uFE0F \u3010 \u0E1E\u0E2D\u0E23\u0E4C\u0E15 15 \u0E0A\u0E38\u0E14 (\u0E04\u0E31\u0E14\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E40\u0E25\u0E02\u0E44\u0E21\u0E48\u0E0B\u0E49\u0E33\u0E2B\u0E25\u0E31\u0E01) \u3011:
\u{1F947} Tier 1 (\u0E40\u0E21\u0E47\u0E14\u0E17\u0E2D\u0E07): ${conv3D.fifteenSetsPortfolio.tier1Gold.join(" - ")}
\u{1F948} Tier 2 (\u0E40\u0E21\u0E47\u0E14\u0E40\u0E07\u0E34\u0E19): ${conv3D.fifteenSetsPortfolio.tier2Silver.join(" - ")}
\u{1F949} Tier 3 (\u0E2B\u0E25\u0E31\u0E01\u0E40\u0E2A\u0E23\u0E34\u0E21): ${conv3D.fifteenSetsPortfolio.tier3Shield.join(" - ")}

\u2B50 4 \u0E15\u0E31\u0E27\u0E41\u0E08\u0E47\u0E01\u0E1E\u0E2D\u0E15\u0E40\u0E2A\u0E23\u0E34\u0E21: ${conv3D.fourDigitJackpot}
\u{1F409} \u0E19\u0E32\u0E21\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E21\u0E07\u0E04\u0E25: ${conv3D.animalLink.name} (${conv3D.animalLink.number}) / ${conv3D.animalBackup.name} (${conv3D.animalBackup.number})

\u{1F4CC} \u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E04\u0E33\u0E19\u0E27\u0E13\u0E15\u0E32\u0E21\u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E22\u0E49\u0E2D\u0E19\u0E2B\u0E25\u0E31\u0E07 \u0E42\u0E1B\u0E23\u0E14\u0E40\u0E2A\u0E35\u0E48\u0E22\u0E07\u0E42\u0E0A\u0E04\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E21\u0E35\u0E2A\u0E15\u0E34
#\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 #\u0E23\u0E39\u0E14\u0E2B\u0E19\u0E49\u0E32\u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E34\u0E1A #\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27 #2\u0E15\u0E31\u0E27\u0E1A\u0E19 #15\u0E0A\u0E38\u0E14\u0E01\u0E31\u0E19\u0E2B\u0E25\u0E38\u0E14 #\u0E2B\u0E27\u0E22\u0E1E\u0E31\u0E12\u0E19\u0E32 #\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E2B\u0E27\u0E22\u0E25\u0E32\u0E27`,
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
        if (fbConfig.pauseOnRedZone !== false) {
          const laoDraws = getAllDraws("lao");
          const laoLiveV3 = computeLiveMarketV3Report(
            laoDraws,
            "lao",
            post.drawDate,
            post.drawDateThai,
            getV3ConfigForMarket("lao"),
            200
          );
          if (laoLiveV3.report.riskZone === "RED") {
            console.log(`[AutoScheduler] Paused Facebook post for ${post.drawDate}: RED ZONE (Circuit Breaker Active)`);
            post.errorLog = `\u0E2B\u0E22\u0E38\u0E14\u0E42\u0E1E\u0E2A\u0E15\u0E4C\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34: \u0E15\u0E34\u0E14\u0E42\u0E0B\u0E19\u0E41\u0E14\u0E07 CIRCUIT BREAKER (${laoLiveV3.report.circuitState.consecutivePlayMisses}/2 \u0E23\u0E2D\u0E1A)`;
            savePosts(scheduledPosts);
            continue;
          }
        }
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
      const breakerLimit = single19.circuitBreaker?.missThreshold ?? CIRCUIT_BREAKER_LIMIT;
      const consecutiveMisses = Math.max(breakerLimit, single19.circuitBreaker?.consecutivePlayMisses ?? breakerLimit);
      return `${cfg.flag} \u0E1B\u0E23\u0E30\u0E01\u0E32\u0E28\u0E2A\u0E16\u0E32\u0E19\u0E30${cfg.name} \u0E1B\u0E23\u0E30\u0E08\u0E33${dateLabel} ${cfg.flag}
\u{1F534} \u0E2A\u0E16\u0E32\u0E19\u0E30: COOL-DOWN (\u0E1E\u0E31\u0E01\u0E14\u0E39\u0E40\u0E0A\u0E34\u0E07 - \u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E01\u0E31\u0E19 ${consecutiveMisses} \u0E23\u0E2D\u0E1A / \u0E40\u0E01\u0E13\u0E11\u0E4C ${breakerLimit} \u0E23\u0E2D\u0E1A)

\u23F8\uFE0F \u0E23\u0E30\u0E1A\u0E1A Circuit Breaker \u0E17\u0E33\u0E07\u0E32\u0E19\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34: \u0E2A\u0E16\u0E32\u0E19\u0E30 PLAY \u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E2B\u0E25\u0E38\u0E14\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E19\u0E04\u0E23\u0E1A ${consecutiveMisses} \u0E23\u0E2D\u0E1A \u0E08\u0E36\u0E07\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E23\u0E2D\u0E1A\u0E1B\u0E31\u0E08\u0E08\u0E38\u0E1A\u0E31\u0E19\u0E40\u0E1B\u0E47\u0E19 COOL-DOWN \u0E41\u0E25\u0E30\u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E41\u0E19\u0E30\u0E19\u0E33\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27 \u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E30\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E1C\u0E25\u0E41\u0E25\u0E49\u0E27\u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E40\u0E02\u0E49\u0E32\u0E40\u0E1B\u0E49\u0E32\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 1 \u0E23\u0E2D\u0E1A\u0E08\u0E36\u0E07\u0E08\u0E30\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E15\u0E32\u0E21\u0E1B\u0E01\u0E15\u0E34
${cfg.hashtags}`;
    }
    const animalLine = cfg.hasAnimals ? `
\u{1F409} \u0E19\u0E32\u0E21\u0E2A\u0E31\u0E15\u0E27\u0E4C\u0E21\u0E07\u0E04\u0E25: ${defaultConv3D.animalLink.name} (${defaultConv3D.animalLink.number}) / ${defaultConv3D.animalBackup.name} (${defaultConv3D.animalBackup.number})` : "";
    return `${cfg.flag} \u0E2A\u0E23\u0E38\u0E1B\u0E41\u0E19\u0E27\u0E17\u0E32\u0E07${cfg.name} \u0E1B\u0E23\u0E30\u0E08\u0E33${dateLabel} ${cfg.flag}
(Scoring Engine V3 \u2022 ${single19.signalActionLabel})

\u{1F525} \u3010 \u0E23\u0E39\u0E14\u0E2B\u0E19\u0E49\u0E32 (\u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E34\u0E1A) \u0E1A\u0E19-\u0E25\u0E48\u0E32\u0E07 \u3011: \u2B50 ${d1} \u2B50 (1 \u0E15\u0E31\u0E27 \u0E17\u0E38\u0E19 20\u0E3F / 2 \u0E15\u0E31\u0E27 \u0E17\u0E38\u0E19 40\u0E3F \u2022 \u0E08\u0E48\u0E32\u0E22 90\u0E3F/\u0E40\u0E14\u0E49\u0E07)
\u{1F6E1}\uFE0F \u0E15\u0E31\u0E27\u0E01\u0E31\u0E19\u0E23\u0E2D\u0E07: ${d2}

\u{1F3AF} \u0E40\u0E08\u0E32\u0E30 2 \u0E15\u0E31\u0E27\u0E1A\u0E19 (5 \u0E0A\u0E38\u0E14\u0E04\u0E31\u0E14\u0E1E\u0E34\u0E40\u0E28\u0E29): ${top2.slice(0, 5).join(" - ")}
\u{1F3AF} \u0E40\u0E08\u0E32\u0E30 2 \u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07: ${bot2.slice(0, 4).join(" - ")}

\u{1F451} \u3010 \u0E1F\u0E31\u0E19\u0E18\u0E07 3 \u0E15\u0E31\u0E27\u0E40\u0E15\u0E47\u0E07 \u0E40\u0E21\u0E47\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27 \u3011:  \u{1F31F} ${pick3} \u{1F31F}
\u{1F48E} \u0E0A\u0E38\u0E14 6 \u0E01\u0E25\u0E31\u0E1A: ${perms.join(" - ")}

\u{1F6E1}\uFE0F \u3010 \u0E1E\u0E2D\u0E23\u0E4C\u0E15 15 \u0E0A\u0E38\u0E14 (\u0E04\u0E31\u0E14\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E40\u0E25\u0E02\u0E44\u0E21\u0E48\u0E0B\u0E49\u0E33\u0E2B\u0E25\u0E31\u0E01) \u3011:
\u{1F947} Tier 1 (\u0E40\u0E21\u0E47\u0E14\u0E17\u0E2D\u0E07): ${defaultConv3D.fifteenSetsPortfolio.tier1Gold.join(" - ")}
\u{1F948} Tier 2 (\u0E40\u0E21\u0E47\u0E14\u0E40\u0E07\u0E34\u0E19): ${defaultConv3D.fifteenSetsPortfolio.tier2Silver.join(" - ")}
\u{1F949} Tier 3 (\u0E2B\u0E25\u0E31\u0E01\u0E40\u0E2A\u0E23\u0E34\u0E21): ${defaultConv3D.fifteenSetsPortfolio.tier3Shield.join(" - ")}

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
1. \u0E23\u0E39\u0E14\u0E2B\u0E19\u0E49\u0E32 (\u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E34\u0E1A) \u0E1A\u0E19-\u0E25\u0E48\u0E32\u0E07 (1 \u0E15\u0E31\u0E27 \u0E17\u0E38\u0E19 20\u0E3F / 2 \u0E15\u0E31\u0E27 \u0E17\u0E38\u0E19 40\u0E3F \u0E08\u0E48\u0E32\u0E22 90\u0E3F/\u0E40\u0E14\u0E49\u0E07): \u0E40\u0E14\u0E48\u0E19\u0E2A\u0E38\u0E14 "${mainD}" | \u0E01\u0E31\u0E19\u0E23\u0E2D\u0E07 "${secD}"
2. \u0E2A\u0E16\u0E34\u0E15\u0E34\u0E40\u0E09\u0E1E\u0E32\u0E30${day}: \u0E40\u0E14\u0E48\u0E19\u0E1B\u0E23\u0E30\u0E08\u0E33\u0E27\u0E31\u0E19 ${stats.dayStats[upcoming.dayOfWeek]?.topDigits.map((t) => t.digit).join(", ") || "\u0E23\u0E2D\u0E2A\u0E16\u0E34\u0E15\u0E34\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E15\u0E34\u0E21"}
3. \u0E40\u0E25\u0E02\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14 3 \u0E07\u0E27\u0E14 (Flow): ${stats.flowDigits.join(", ")}
4. \u0E0A\u0E38\u0E14\u0E2B\u0E25\u0E31\u0E01\u0E08\u0E32\u0E01 Scoring Matrix:
   - 3 \u0E15\u0E31\u0E27\u0E40\u0E15\u0E47\u0E07\u0E41\u0E19\u0E30\u0E19\u0E33: ${defaultConv3D.mainPick}
   - \u0E0A\u0E38\u0E14 6 \u0E01\u0E25\u0E31\u0E1A: ${defaultConv3D.permutations6.join(", ")}
   - \u0E1E\u0E2D\u0E23\u0E4C\u0E15 15 \u0E0A\u0E38\u0E14: ${defaultConv3D.wheeling15Sets.join(", ")}
   - 2 \u0E15\u0E31\u0E27\u0E1A\u0E19\u0E40\u0E14\u0E48\u0E19 (00-99 Matrix): ${defaultConv3D.derivedTwoDigits.topList.join(", ")}
   - 2 \u0E15\u0E31\u0E27\u0E25\u0E48\u0E32\u0E07\u0E40\u0E14\u0E48\u0E19: ${defaultConv3D.derivedTwoDigits.bottomList.join(", ")}

\u0E2A\u0E48\u0E07\u0E1C\u0E25\u0E25\u0E31\u0E1E\u0E18\u0E4C\u0E40\u0E1B\u0E47\u0E19 JSON \u0E15\u0E32\u0E21\u0E42\u0E04\u0E23\u0E07\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E19\u0E35\u0E49 (\u0E2B\u0E49\u0E32\u0E21\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E23\u0E39\u0E14\u0E2B\u0E19\u0E49\u0E32\u0E2B\u0E25\u0E31\u0E01 "${mainD}" \u0E40\u0E14\u0E47\u0E14\u0E02\u0E32\u0E14):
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
    const isNonDouble2D = (s) => typeof s === "string" && /^\d{2}$/.test(s) && s[0] !== s[1];
    const isNonDouble3D = (s) => typeof s === "string" && /^\d{3}$/.test(s) && s[0] !== s[1] && s[1] !== s[2] && s[0] !== s[2];
    const filter2D = (arr, fallback) => {
      const cleaned = Array.isArray(arr) ? arr.filter(isNonDouble2D) : [];
      return cleaned.length > 0 ? cleaned : fallback;
    };
    const filter3D = (arr, fallback) => {
      const cleaned = Array.isArray(arr) ? arr.filter(isNonDouble3D) : [];
      return cleaned.length > 0 ? cleaned : fallback;
    };
    const conv3D = parsedData.threeDigitConviction || defaultConv3D;
    const main3D = isNonDouble3D(conv3D.mainPick) ? conv3D.mainPick : defaultConv3D.mainPick;
    const top2List = filter2D(parsedData.twoDigitsTop, defaultConv3D.derivedTwoDigits.topList);
    const bot2List = filter2D(parsedData.twoDigitsBottom, defaultConv3D.derivedTwoDigits.bottomList);
    const cleanSupporting3D = filter3D(conv3D.supportingPicks, defaultConv3D.supportingPicks);
    const cleanPerms6 = filter3D(conv3D.permutations6, defaultConv3D.permutations6);
    const cleanDirect3D = filter3D(parsedData.threeDigitsDirect, [main3D, ...cleanSupporting3D]);
    const cleanSwap3D = filter3D(parsedData.threeDigitsSwap, cleanPerms6.filter((x) => x !== main3D));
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
        supportingPicks: cleanSupporting3D,
        permutations6: cleanPerms6,
        wheeling4Digits: conv3D.wheeling4Digits || defaultConv3D.wheeling4Digits,
        wheeling4Sets: filter3D(conv3D.wheeling4Sets, defaultConv3D.wheeling4Sets),
        wheeling5Digits: conv3D.wheeling5Digits || defaultConv3D.wheeling5Digits,
        wheeling5Sets: filter3D(conv3D.wheeling5Sets, defaultConv3D.wheeling5Sets),
        derivedTwoDigits: {
          top: top2List[0] || defaultConv3D.derivedTwoDigits.top,
          bottom: bot2List[0] || defaultConv3D.derivedTwoDigits.bottom,
          topList: top2List,
          bottomList: bot2List
        },
        fourDigitJackpot: conv3D.fourDigitJackpot || defaultConv3D.fourDigitJackpot,
        totalSum: conv3D.totalSum || defaultConv3D.totalSum,
        animalLink: conv3D.animalLink || defaultConv3D.animalLink,
        strategyReason: conv3D.strategyReason || defaultConv3D.strategyReason
      },
      fourDigitConviction: defaultConv4D,
      fourDigitsSet: parsedData.fourDigitsSet || [defaultConv3D.fourDigitJackpot, ...defaultConv4D.supportingPicks],
      threeDigitsDirect: cleanDirect3D,
      threeDigitsSwap: cleanSwap3D,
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
app.get("/api/v3/config", (_req, res) => {
  res.json({ success: true, configs: v3MarketConfigs });
});
app.post("/api/v3/config", (req, res) => {
  const { lotteryType: rawType, config } = req.body || {};
  const lt = resolveLotteryType(rawType);
  if (!config || typeof config !== "object" || !config.weights) {
    return res.status(400).json({ success: false, error: "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E01\u0E32\u0E23\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32 V3 \u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" });
  }
  const cleanCfg = {
    weights: {
      w1: Math.max(0, Number(config.weights.w1) || 0),
      w2: Math.max(0, Number(config.weights.w2) || 0),
      w3: Math.max(0, Number(config.weights.w3) || 0),
      w4: Math.max(0, Number(config.weights.w4) || 0)
    },
    dayFactorEnabled: Boolean(config.dayFactorEnabled),
    dayFactorMode: config.dayFactorMode === "traditional" ? "traditional" : "empirical",
    adaptiveCalibrationEnabled: config.adaptiveCalibrationEnabled !== false
  };
  v3MarketConfigs = { ...v3MarketConfigs, [lt]: cleanCfg };
  saveV3MarketConfigs(v3MarketConfigs);
  return res.json({ success: true, lotteryType: lt, config: cleanCfg, configs: v3MarketConfigs });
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
function getAlertTimeInfoForLottery(lt) {
  if (lt === "lao") {
    return computeTargetAlertTime(telegramConfig.hoursAhead, telegramConfig.customAlertTime);
  }
  if (lt === "hanoi" || lt === "malay") {
    return computeTargetAlertTime(2, telegramConfig.earlyAlertTime || "16:30");
  }
  if (isStockLottery(lt)) {
    return computeTargetAlertTime(1, LOTTERY_CONFIGS[lt].defaultAlertTime);
  }
  return computeTargetAlertTime(2, telegramConfig.preDrawAlertTime || LOTTERY_CONFIGS[lt].defaultAlertTime);
}
function buildDefaultTelegramMessage(upcoming, _stats, lotteryType = "lao", drawsInput) {
  const draws = drawsInput && drawsInput.length > 0 ? drawsInput : getAllDraws(lotteryType);
  const liveV3 = computeLiveMarketV3Report(
    draws,
    lotteryType,
    upcoming.drawDate,
    upcoming.drawDateThai,
    getV3ConfigForMarket(lotteryType),
    200
  );
  return buildV3TelegramMessage(lotteryType, upcoming.drawDateThai, liveV3.report);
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
var CLAIM_SENDING_TTL_SEC = 300;
var CLAIM_SENT_TTL_SEC = 9e4;
var MEMORY_DEDUP_MS = 25 * 60 * 60 * 1e3;
var MANUAL_DEDUP_MS = 15 * 1e3;
var inFlightOrSentClaims = /* @__PURE__ */ new Map();
var recentDispatchHashes = /* @__PURE__ */ new Map();
function getRedisRestConfig() {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").trim().replace(/\/+$/, "");
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();
  if (!url || !token) return null;
  return { url, token };
}
async function execRedisRestCommand(args) {
  const cfg = getRedisRestConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(4e3)
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    return data && "result" in data ? data.result : null;
  } catch {
    return null;
  }
}
var inFlightSentLogKeys = /* @__PURE__ */ new Set();
function buildSentLogKey(marketId, dateStr) {
  return `${marketId}_${dateStr}`;
}
function hasSentLog(marketId, dateStr) {
  const key = buildSentLogKey(marketId, dateStr);
  return Boolean(inFlightSentLogKeys.has(key) || telegramConfig.sentLog?.[key]);
}
function pruneSentLog(logMap) {
  const out = {};
  if (!logMap || typeof logMap !== "object") return out;
  const cutoffMs = Date.now() - 35 * 24 * 60 * 60 * 1e3;
  for (const [k, ts] of Object.entries(logMap)) {
    if (!ts) continue;
    const parsed = Date.parse(ts);
    if (Number.isNaN(parsed) || parsed >= cutoffMs) {
      out[k] = ts;
    }
  }
  return out;
}
function buildTelegramClaimKey(chatIds, lotteryType, todayStr) {
  const sortedChats = [...chatIds].sort().join(",");
  const chatHash = import_crypto.default.createHash("sha256").update(sortedChats || "default").digest("hex").slice(0, 12);
  return `tg_alert_claim:${chatHash}:${lotteryType}:${todayStr}`;
}
function syncTelegramConfigFlagsFromDisk() {
  const disk = readJsonFile(TELEGRAM_CONFIG_FILENAME);
  if (!disk) return;
  const mergeNewerDates = (diskMap, memMap) => {
    const out = { ...memMap || {} };
    for (const [k, v] of Object.entries(diskMap || {})) {
      const key = k;
      if (v && (!out[key] || v > out[key])) {
        out[key] = v;
      }
    }
    return out;
  };
  telegramConfig.lastNotifiedByType = mergeNewerDates(
    disk.lastNotifiedByType,
    telegramConfig.lastNotifiedByType
  );
  telegramConfig.lastAttemptByType = mergeNewerDates(
    disk.lastAttemptByType,
    telegramConfig.lastAttemptByType
  );
  telegramConfig.sentLog = pruneSentLog({
    ...telegramConfig.sentLog || {},
    ...disk.sentLog || {}
  });
  if (disk.lastNotifiedDate && (!telegramConfig.lastNotifiedDate || disk.lastNotifiedDate > telegramConfig.lastNotifiedDate)) {
    telegramConfig.lastNotifiedDate = disk.lastNotifiedDate;
  }
}
async function acquireTelegramSendClaim(key) {
  const safeName = key.replace(/[^a-zA-Z0-9_-]/g, "_");
  const lockPath = import_path.default.join(RUNTIME_DIR, `.${safeName}.lock`);
  const now = Date.now();
  const mem = inFlightOrSentClaims.get(key);
  if (mem && mem.expiresAt > now) {
    return { key, lockPath, usedRedis: false, acquired: false, reason: `memory:${mem.status}` };
  }
  let usedRedis = false;
  if (getRedisRestConfig()) {
    const res = await execRedisRestCommand(["SET", key, `sending:${now}`, "EX", CLAIM_SENDING_TTL_SEC, "NX"]);
    if (res === "OK") {
      usedRedis = true;
    } else if (res !== null) {
      inFlightOrSentClaims.set(key, { status: "sent", expiresAt: now + CLAIM_SENDING_TTL_SEC * 1e3 });
      return { key, lockPath, usedRedis: false, acquired: false, reason: "redis:already-claimed" };
    }
  }
  try {
    const fd = import_fs.default.openSync(lockPath, "wx");
    import_fs.default.writeFileSync(fd, JSON.stringify({ status: "sending", ts: now }), "utf-8");
    import_fs.default.closeSync(fd);
  } catch (err) {
    if (err?.code === "EEXIST") {
      try {
        const existing = JSON.parse(import_fs.default.readFileSync(lockPath, "utf-8"));
        const isSent = existing?.status === "sent" && now - (existing?.ts || 0) < MEMORY_DEDUP_MS;
        const isActiveSending = existing?.status === "sending" && now - (existing?.ts || 0) < CLAIM_SENDING_TTL_SEC * 1e3;
        if (isSent || isActiveSending) {
          if (usedRedis) await execRedisRestCommand(["DEL", key]);
          inFlightOrSentClaims.set(key, {
            status: isSent ? "sent" : "sending",
            expiresAt: now + (isSent ? MEMORY_DEDUP_MS : CLAIM_SENDING_TTL_SEC * 1e3)
          });
          return { key, lockPath, usedRedis: false, acquired: false, reason: `file:${existing?.status}` };
        }
        import_fs.default.writeFileSync(lockPath, JSON.stringify({ status: "sending", ts: now }), "utf-8");
      } catch {
        if (usedRedis) await execRedisRestCommand(["DEL", key]);
        return { key, lockPath, usedRedis: false, acquired: false, reason: "file:busy" };
      }
    }
  }
  inFlightOrSentClaims.set(key, { status: "sending", expiresAt: now + CLAIM_SENDING_TTL_SEC * 1e3 });
  return { key, lockPath, usedRedis, acquired: true };
}
async function markTelegramSendClaimSent(claim) {
  const now = Date.now();
  inFlightOrSentClaims.set(claim.key, { status: "sent", expiresAt: now + MEMORY_DEDUP_MS });
  try {
    import_fs.default.writeFileSync(claim.lockPath, JSON.stringify({ status: "sent", ts: now }), "utf-8");
  } catch {
  }
  if (claim.usedRedis) {
    await execRedisRestCommand(["SET", claim.key, `sent:${now}`, "EX", CLAIM_SENT_TTL_SEC]);
  }
}
async function releaseTelegramSendClaimOnFailure(claim) {
  inFlightOrSentClaims.delete(claim.key);
  try {
    if (import_fs.default.existsSync(claim.lockPath)) import_fs.default.unlinkSync(claim.lockPath);
  } catch {
  }
  if (claim.usedRedis) {
    await execRedisRestCommand(["DEL", claim.key]);
  }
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
    const dedupWindowMs = options?.dedupWindowMs ?? MANUAL_DEDUP_MS;
    const msgHash = import_crypto.default.createHash("sha256").update(`${[...chatIds].sort().join(",")}|${message.trim()}`).digest("hex").slice(0, 24);
    const nowMs = Date.now();
    const lastSentAt = recentDispatchHashes.get(msgHash);
    if (dedupWindowMs > 0 && lastSentAt && nowMs - lastSentAt < dedupWindowMs) {
      return {
        success: true,
        skippedDuplicate: true,
        message: "\u0E02\u0E49\u0E32\u0E21\u0E01\u0E32\u0E23\u0E2A\u0E48\u0E07\u0E0B\u0E49\u0E33\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34 (\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19\u0E40\u0E1E\u0E34\u0E48\u0E07\u0E16\u0E39\u0E01\u0E2A\u0E48\u0E07\u0E44\u0E1B\u0E41\u0E25\u0E49\u0E27)",
        isSimulated: false
      };
    }
    if (recentDispatchHashes.size > 200) {
      for (const [h, ts] of recentDispatchHashes.entries()) {
        if (nowMs - ts > MEMORY_DEDUP_MS) recentDispatchHashes.delete(h);
      }
    }
    recentDispatchHashes.set(msgHash, nowMs);
    const threadIdStr = (options?.topicThreadId ?? telegramConfig.topicThreadId ?? "").trim();
    const threadId = threadIdStr && /^\d+$/.test(threadIdStr) ? parseInt(threadIdStr, 10) : void 0;
    const shouldPin = options?.pinMessage ?? telegramConfig.pinMessage ?? false;
    const silent = options?.disableNotification ?? telegramConfig.disableNotification ?? false;
    const looksLikeHtml = /<(b|i|code|pre|strong|em|u|s)\b/i.test(message);
    const safeText = looksLikeHtml ? sanitizeTelegramHtmlMessage(message) : message.replace(/</g, "").replace(/>/g, "");
    const successes = [];
    const failures = [];
    for (const cid of chatIds) {
      try {
        const endpoint = `https://api.telegram.org/bot${token}/sendMessage`;
        const payload = {
          chat_id: cid,
          text: safeText,
          disable_notification: silent
        };
        if (looksLikeHtml) payload.parse_mode = "HTML";
        if (threadId) payload.message_thread_id = threadId;
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(1e4)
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
            }),
            signal: AbortSignal.timeout(5e3)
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
    recentDispatchHashes.delete(msgHash);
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
var STOCK_CRON_GROUPS = {
  stock_morning: ["stock_nikkei_m", "stock_china_m", "stock_hangseng_m", "stock_taiwan"],
  stock_afternoon: ["stock_nikkei_a", "stock_korea", "stock_china_a", "stock_hangseng_a"],
  stock_evening: ["stock_singapore", "stock_thai", "stock_india", "stock_egypt"],
  stock_night: ["stock_russia", "stock_germany", "stock_uk", "stock_dowjones"],
  stock_1530: ["stock_singapore", "stock_thai"],
  stock_1830: ["stock_egypt", "stock_germany", "stock_uk", "stock_dowjones"]
};
async function runTelegramAutoScheduler(options) {
  if (isTelegramSchedulerRunning) {
    return { triggered: false, reason: "\u0E01\u0E33\u0E25\u0E31\u0E07\u0E1B\u0E23\u0E30\u0E21\u0E27\u0E25\u0E1C\u0E25\u0E23\u0E2D\u0E1A\u0E2A\u0E48\u0E07 Telegram \u0E2D\u0E22\u0E39\u0E48" };
  }
  isTelegramSchedulerRunning = true;
  try {
    syncTelegramConfigFlagsFromDisk();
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
    } else if (options?.slot && options.slot in STOCK_CRON_GROUPS) {
      const groupSet = new Set(
        STOCK_CRON_GROUPS[options.slot]
      );
      scopedEnabled = enabledLotteries.filter((lt) => groupSet.has(lt));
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
        const effectiveCutoffMin = (cfg.alertDaysBefore || 0) >= 1 || lt === "stock_dowjones" ? 23 * 60 + 55 : cfg.cutoffTotalMin;
        if (currentTotalMin > effectiveCutoffMin) {
          skipReasons.push(`${cfg.shortName}: \u0E40\u0E25\u0E22\u0E40\u0E27\u0E25\u0E32\u0E2A\u0E48\u0E07\u0E41\u0E25\u0E49\u0E27`);
          continue;
        }
        if (hasSentLog(lt, todayStr)) {
          skipReasons.push(`${cfg.shortName}: \u0E01\u0E31\u0E19\u0E0B\u0E49\u0E33 (${buildSentLogKey(lt, todayStr)} \u0E2A\u0E48\u0E07\u0E41\u0E25\u0E49\u0E27)`);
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
    if (!options?.skipInternalSync) {
      await Promise.race([
        Promise.all(
          dueTypes.map((lt) => {
            const st = liveSyncState[lt];
            const needsFreshSync = !st.lastSyncedAt || Boolean(inFlightSyncPromises[lt]) || Date.now() - new Date(st.lastSyncedAt).getTime() > LIVE_CHECK_COOLDOWN_MS;
            return needsFreshSync ? syncLotteryFromLiveSource(lt, { force: !st.lastSyncedAt }) : Promise.resolve();
          })
        ),
        new Promise((resolve) => setTimeout(resolve, 6e3))
      ]);
    }
    const dispatchedResults = [];
    const targetChatIds = parseTelegramChatIds(getEffectiveTelegramChatId());
    telegramConfig.lastNotifiedByType = telegramConfig.lastNotifiedByType || {};
    telegramConfig.lastAttemptByType = telegramConfig.lastAttemptByType || {};
    telegramConfig.sentLog = pruneSentLog(telegramConfig.sentLog);
    for (const lt of dueTypes) {
      syncTelegramConfigFlagsFromDisk();
      const sentLogKey = buildSentLogKey(lt, todayStr);
      if (!options?.force && (hasSentLog(lt, todayStr) || telegramConfig.lastNotifiedByType?.[lt] === todayStr)) {
        skipReasons.push(`${LOTTERY_CONFIGS[lt].shortName}: \u0E01\u0E31\u0E19\u0E2A\u0E48\u0E07\u0E0B\u0E49\u0E33 (${sentLogKey})`);
        continue;
      }
      const cfg = LOTTERY_CONFIGS[lt];
      let claim = null;
      if (!options?.force) {
        const claimKey = buildTelegramClaimKey(targetChatIds, lt, todayStr);
        claim = await acquireTelegramSendClaim(claimKey);
        if (!claim.acquired) {
          skipReasons.push(`${cfg.shortName}: \u0E1B\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E2A\u0E48\u0E07\u0E0B\u0E49\u0E33 (${claim.reason || "locked"})`);
          continue;
        }
        inFlightSentLogKeys.add(sentLogKey);
      }
      const draws = getAllDraws(lt);
      const upcoming = getUpcomingLaoDraw(/* @__PURE__ */ new Date(), cfg.defaultDaysAheadPost, draws, lt);
      const liveV3 = computeLiveMarketV3Report(
        draws,
        lt,
        upcoming.drawDate,
        upcoming.drawDateThai,
        getV3ConfigForMarket(lt),
        200
      );
      const autoMsg = buildV3TelegramMessage(lt, upcoming.drawDateThai, liveV3.report);
      let res;
      try {
        res = await dispatchTelegramNotification(autoMsg, void 0, void 0, {
          dedupWindowMs: options?.force ? MANUAL_DEDUP_MS : CLAIM_SENT_TTL_SEC * 1e3
        });
      } catch (dispatchErr) {
        inFlightSentLogKeys.delete(sentLogKey);
        if (claim) await releaseTelegramSendClaimOnFailure(claim);
        throw dispatchErr;
      }
      telegramConfig.lastSyncTime = (/* @__PURE__ */ new Date()).toISOString();
      if (res.success && !res.isSimulated) {
        telegramConfig.sentLog[sentLogKey] = (/* @__PURE__ */ new Date()).toISOString();
        telegramConfig.lastNotifiedByType[lt] = todayStr;
        if (lt === "lao") telegramConfig.lastNotifiedDate = todayStr;
        delete telegramConfig.lastAttemptByType[lt];
        if (claim) await markTelegramSendClaimSent(claim);
        saveTelegramConfig(telegramConfig);
      } else if (res.isSimulated) {
        telegramConfig.sentLog[sentLogKey] = (/* @__PURE__ */ new Date()).toISOString();
        telegramConfig.lastAttemptByType[lt] = todayStr;
        if (claim) await markTelegramSendClaimSent(claim);
        saveTelegramConfig(telegramConfig);
      } else {
        inFlightSentLogKeys.delete(sentLogKey);
        telegramConfig.lastAttemptByType[lt] = todayStr;
        if (claim) await releaseTelegramSendClaimOnFailure(claim);
        saveTelegramConfig(telegramConfig);
      }
      if (res.skippedDuplicate) {
        skipReasons.push(`${cfg.shortName}: \u0E02\u0E49\u0E32\u0E21\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E0B\u0E49\u0E33\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34`);
        continue;
      }
      const breakerLimit = CIRCUIT_BREAKER_LIMIT;
      const consecutiveMisses = Math.max(breakerLimit, liveV3.report.circuitState.consecutivePlayMisses);
      const targetRecipient = getEffectiveTelegramChatId() || (res.isSimulated ? "\u0E08\u0E33\u0E25\u0E2D\u0E07" : "Telegram Group");
      const v3Summary = liveV3.report.riskZone === "RED" ? `[${cfg.shortName} \u{1F534}COOL-DOWN] \u0E1E\u0E31\u0E01\u0E14\u0E39\u0E40\u0E0A\u0E34\u0E07 (\u0E2B\u0E25\u0E38\u0E14 ${consecutiveMisses}/${breakerLimit} \u0E23\u0E2D\u0E1A) \u2014 \u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14` : liveV3.report.riskZone === "YELLOW" ? `[${cfg.shortName} \u{1F7E1}WATCH] \u0E2A\u0E31\u0E0D\u0E0D\u0E32\u0E13\u0E01\u0E49\u0E33\u0E01\u0E36\u0E48\u0E07 \u2014 \u0E07\u0E14\u0E41\u0E2A\u0E14\u0E07\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E43\u0E19\u0E23\u0E2D\u0E1A\u0E19\u0E35\u0E49` : `[${cfg.shortName} \u{1F7E2}PLAY] \u0E23\u0E39\u0E14\u0E2B\u0E19\u0E49\u0E32 (\u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E34\u0E1A) \u0E1A\u0E19-\u0E25\u0E48\u0E32\u0E07 ${liveV3.report.betPlan.digitCount} \u0E15\u0E31\u0E27: ${liveV3.report.betPlan.recommendedDigits.join(",")} (\u0E17\u0E38\u0E19 ${liveV3.report.betPlan.costBaht}\u0E3F \u2022 \u0E08\u0E48\u0E32\u0E22 90\u0E3F \u2022 ${liveV3.report.confidencePercent}%)`;
      const logItem = {
        id: `tg_auto_${lt}_${Date.now()}`,
        sentAt: (/* @__PURE__ */ new Date()).toISOString(),
        lotteryType: lt,
        drawDate: todayStr,
        drawDateThai: `${cfg.flag} ${cfg.shortName} \u2022 ${upcoming.drawDateThai}`,
        status: res.success ? res.isSimulated ? "simulated" : "success" : "failed",
        recipient: targetRecipient,
        numbersSummary: v3Summary,
        messagePreview: autoMsg.replace(/<[^>]+>/g, "").slice(0, 140) + "...",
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
      reason: dispatchedResults.length === 0 && skipReasons.length > 0 ? skipReasons.join(" | ") : void 0,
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
  syncTelegramConfigFlagsFromDisk();
  res.json({
    success: true,
    schedulerStatus: getTelegramSchedulerStatus(),
    config: telegramConfig,
    logs: telegramLogs,
    check: { triggered: false, reason: "readonly-status" }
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
  const liveV3 = computeLiveMarketV3Report(
    draws,
    lotteryType,
    upcoming.drawDate,
    upcoming.drawDateThai,
    getV3ConfigForMarket(lotteryType),
    200
  );
  const messageToSend = customMessage || buildV3TelegramMessage(lotteryType, upcoming.drawDateThai, liveV3.report);
  const result = await dispatchTelegramNotification(messageToSend, chatIdToUse, tokenToUse, {
    topicThreadId,
    pinMessage,
    disableNotification
  });
  const testBreakerLimit = CIRCUIT_BREAKER_LIMIT;
  const testConsecutiveMisses = Math.max(testBreakerLimit, liveV3.report.circuitState.consecutivePlayMisses);
  const v3Summary = liveV3.report.riskZone === "RED" ? `[${cfg.shortName} \u{1F534}COOL-DOWN] \u0E1E\u0E31\u0E01\u0E14\u0E39\u0E40\u0E0A\u0E34\u0E07 (\u0E2B\u0E25\u0E38\u0E14 ${testConsecutiveMisses}/${testBreakerLimit} \u0E23\u0E2D\u0E1A) \u2014 \u0E0B\u0E48\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14` : liveV3.report.riskZone === "YELLOW" ? `[${cfg.shortName} \u{1F7E1}WATCH] \u0E2A\u0E31\u0E0D\u0E0D\u0E32\u0E13\u0E01\u0E49\u0E33\u0E01\u0E36\u0E48\u0E07 \u2014 \u0E07\u0E14\u0E41\u0E2A\u0E14\u0E07\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E43\u0E19\u0E23\u0E2D\u0E1A\u0E19\u0E35\u0E49` : `[${cfg.shortName} \u{1F7E2}PLAY] \u0E23\u0E39\u0E14\u0E2B\u0E19\u0E49\u0E32 (\u0E2B\u0E25\u0E31\u0E01\u0E2A\u0E34\u0E1A) \u0E1A\u0E19-\u0E25\u0E48\u0E32\u0E07 ${liveV3.report.betPlan.digitCount} \u0E15\u0E31\u0E27: ${liveV3.report.betPlan.recommendedDigits.join(",")} (\u0E17\u0E38\u0E19 ${liveV3.report.betPlan.costBaht}\u0E3F \u2022 \u0E08\u0E48\u0E32\u0E22 90\u0E3F \u2022 ${liveV3.report.confidencePercent}%)`;
  const newLog = {
    id: `tg_log_${Date.now()}`,
    sentAt: (/* @__PURE__ */ new Date()).toISOString(),
    lotteryType,
    drawDate: upcoming.drawDate,
    drawDateThai: `${cfg.flag} ${cfg.shortName} \u2022 ${upcoming.drawDateThai}`,
    status: result.success ? result.isSimulated ? "simulated" : "success" : "failed",
    recipient: chatIdToUse || (result.isSimulated ? "\u0E08\u0E33\u0E25\u0E2D\u0E07" : "Telegram Group"),
    numbersSummary: v3Summary,
    messagePreview: messageToSend.replace(/<[^>]+>/g, "").slice(0, 140) + "...",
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
  const validSlots = /* @__PURE__ */ new Set([
    "morning",
    "thai",
    "predraw",
    "early",
    "lao",
    "stock_morning",
    "stock_afternoon",
    "stock_evening",
    "stock_night",
    "stock_1530",
    "stock_1830"
  ]);
  const slot = validSlots.has(rawSlot) ? rawSlot : void 0;
  const ua = String(req.headers["user-agent"] || "").toLowerCase();
  const isVercelCron = ua.includes("vercel-cron") || Boolean(req.headers["x-vercel-cron"]) || req.query.cron === "vercel";
  const syncTargetTypes = lotteryType ? [lotteryType] : slot === "morning" ? ["baac", "gsb"] : slot === "thai" || slot === "predraw" ? ["thai", "gsb", "baac"] : slot === "early" ? ["hanoi", "malay"] : slot === "lao" ? ["lao"] : slot && slot in STOCK_CRON_GROUPS ? [...STOCK_CRON_GROUPS[slot]] : [...MAIN_LOTTERY_TYPES];
  await Promise.race([
    syncAllLotteriesFromLive({ force: false, types: syncTargetTypes }),
    new Promise((resolve) => setTimeout(resolve, 5e3))
  ]);
  const outcome = await runTelegramAutoScheduler({
    force,
    source: force ? "manual-force" : isVercelCron ? "vercel-cron" : "external-cron",
    lotteryType,
    slot,
    allowCronHourGrace: isVercelCron || Boolean(slot) || Boolean(lotteryType),
    skipInternalSync: true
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
  } else if (rawSlot in STOCK_CRON_GROUPS) {
    targetTypes = [...STOCK_CRON_GROUPS[rawSlot]];
  } else if (rawSlot === "stocks" || rawSlot === "stock") {
    resolvedSlot = "stocks";
    targetTypes = [...STOCK_LOTTERY_TYPES];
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
  buildDefaultTelegramMessage,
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
