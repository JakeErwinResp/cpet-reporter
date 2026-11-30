import type { Demographics } from "@/types/cpet";

/**
 * SHIP reference equations (Glaeser/Wasserman tables).
 * Variables: A = age [years], H = height [cm], W = weight [kg],
 * bb = beta blocker (0/1), cs = current smoker (0/1), f = female dummy (0/1).
 * Each parameter has one row per quantile; m = Männer coefficients, f = Frauen.
 */

export interface Coefs {
  c?: number;
  a?: number;
  a2?: number;
  a3?: number;
  h?: number;
  w?: number;
  w3?: number;
  wm2?: number;
  bb?: number;
  cs?: number;
  f?: number;
}

export interface QuantileRow {
  q: number;
  m: Coefs;
  f: Coefs;
}

export interface ShipParameter {
  id: string;
  label: string;
  unit: string;
  category: string;
  rows: QuantileRow[];
}

export const SHIP_PARAMETERS: ShipParameter[] = [
  {
    id: "maxLeistung",
    label: "Maximale Leistung",
    unit: "W",
    category: "Leistungsfähigkeit",
    rows: [
      { q: 0.05, m: { c: -202.126, a: -0.8136, h: 2.2017, w: -0.0236 }, f: { c: 24.479, a: -0.7804, h: 0.5196, w: 0.3733 } },
      { q: 0.1, m: { c: -50.668, a: -1.0416, h: 1.3858, w: 0.2037 }, f: { c: 10.425, a: -0.6341, h: 0.6871, w: 0.1785 } },
      { q: 0.5, m: { c: -103.512, a: -1.5576, h: 2.2114, w: -0.1198 }, f: { c: -80.628, a: -0.7698, h: 1.4038, w: 0.2873 } },
    ],
  },
  {
    id: "vo2Rest",
    label: "VO2 Ruhe",
    unit: "ml/min",
    category: "Leistungsfähigkeit",
    rows: [
      { q: 0.05, m: { c: 30.466, a: -0.7824, h: 0.4901, w: 2.4074 }, f: { c: -93.394, a: -0.0373, h: 1.3664, w: 1.2239 } },
      { q: 0.1, m: { c: 67.665, a: -0.7873, h: 0.2455, w: 2.6325 }, f: { c: 61.174, a: -0.3867, h: 0.4728, w: 1.5812 } },
      { q: 0.5, m: { c: 41.049, a: -1.2035, h: 0.8819, w: 2.4902 }, f: { c: 67.444, a: -0.1612, h: 0.4919, w: 2.0006 } },
      { q: 0.9, m: { c: -3.51, a: -1.4892, h: 1.1106, w: 3.553 }, f: { c: -154.589, a: -0.2584, h: 2.138, w: 2.0839 } },
      { q: 0.95, m: { c: 124.403, a: -1.3815, h: 0.0971, w: 4.5315 }, f: { c: -214.424, a: -0.2763, h: 2.832, w: 1.5743 } },
    ],
  },
  {
    id: "peakVo2",
    label: "peak VO2",
    unit: "ml/min",
    category: "Leistungsfähigkeit",
    rows: [
      { q: 0.05, m: { c: 533.071, a: -15.0769, h: 7.1869, w: 9.4892 }, f: { c: 531.387, a: -7.7033, h: 2.9842, w: 9.1722 } },
      { q: 0.1, m: { c: 1761.773, a: -17.1974, h: 1.2277, w: 10.1231 }, f: { c: 389.056, a: -7.2668, h: 4.6393, w: 7.9446 } },
      { q: 0.5, m: { c: 254.761, a: -22.6925, h: 17.2463, w: 4.4114 }, f: { c: -54.739, a: -9.8085, h: 9.9172, w: 8.0557 } },
    ],
  },
  {
    id: "vo2At",
    label: "VO2 @AT",
    unit: "ml/min",
    category: "Leistungsfähigkeit",
    rows: [
      { q: 0.05, m: { c: 29.509, a: -0.593, h: 3.1646, w: 3.9946 }, f: { c: 913.901, a: -0.7278, h: -2.984, w: 4.3668 } },
      { q: 0.1, m: { c: -84.657, a: -1.881, h: 4.8164, w: 3.5007 }, f: { c: 907.298, a: -2.377, h: -2.3228, w: 5.0725 } },
      { q: 0.5, m: { c: 329.082, a: -4.9426, h: 4.3686, w: 5.4209 }, f: { c: 298.823, a: -1.5512, h: 2.3848, w: 4.7977 } },
    ],
  },
  {
    id: "peakRer",
    label: "peak RER",
    unit: "",
    category: "Leistungsfähigkeit",
    rows: [
      { q: 0.05, m: { c: 0.861, a: -0.0003, h: 0.0015, w: -0.001 }, f: { c: 1.05, a: -0.001, h: 0.0005, w: -0.0008 } },
      { q: 0.1, m: { c: 0.922, a: -0.0006, h: 0.0012, w: -0.0009 }, f: { c: 1.009, a: -0.001, h: 0.0011, w: -0.0013 } },
      { q: 0.5, m: { c: 1.094, a: -0.001, h: 0.0013, w: -0.0018 }, f: { c: 1.05, a: -0.0007, h: 0.0014, w: -0.0015 } },
    ],
  },
  {
    id: "hrMax",
    label: "Maximale Herzfrequenz",
    unit: "1/min",
    category: "Hämodynamik",
    rows: [
      { q: 0.05, m: { c: 153.473, a3: -0.0001, h: 0.1203, w: -0.2342 }, f: { c: 272.302, a: -1.2624, h: -0.4645, w: -0.002 } },
      { q: 0.1, m: { c: 164.367, a3: -0.0001, h: 0.1162, w: -0.2289 }, f: { c: 234.836, a: -1.1249, h: -0.227, w: -0.031 } },
      { q: 0.5, m: { c: 202.986, a: -0.8214, h: 0.0796, w: -0.14 }, f: { c: 214.524, a: -0.7549, h: -0.023, w: -0.1864 } },
      { q: 0.9, m: { c: 225.112, a: -0.7344, h: -0.081, w: 0.0427 }, f: { c: 206.498, a: -0.8013, h: 0.1051, w: -0.1347 } },
      { q: 0.95, m: { c: 203.754, a: -0.6556, h: 0.0592, w: -0.0193 }, f: { c: 222.764, a: -0.8587, h: 0.0348, w: -0.1176 } },
    ],
  },
  {
    id: "rrSyst",
    label: "peak RR syst.",
    unit: "mmHg",
    category: "Hämodynamik",
    rows: [
      { q: 0.5, m: { c: 252.355, a: 0.0309, h: -0.3867, w: 0.2918 }, f: { c: 158.843, a: 0.6033, h: -0.2384, w: 0.5761 } },
      { q: 0.9, m: { c: 300.768, a: 0.0063, h: -0.43, w: 0.1913 }, f: { c: 171.547, a: 0.8117, h: 0.0303, w: 0.031 } },
      { q: 0.95, m: { c: 315.859, a: -0.1162, h: -0.3146, w: -0.0694 }, f: { c: 146.003, a: 1.1089, h: 0.2181, w: -0.1289 } },
    ],
  },
  {
    id: "rrDiast",
    label: "peak RR diast.",
    unit: "mmHg",
    category: "Hämodynamik",
    rows: [
      { q: 0.5, m: { c: 92.023, a: 0.1654, h: -0.1352, w: 0.183 }, f: { c: 127.388, a: -0.0177, h: -0.2792, w: 0.1622 } },
      { q: 0.9, m: { c: 166.587, a: 0.0468, h: -0.4641, w: 0.2598 }, f: { c: 110.394, a: 0.2717, h: -0.1684, w: 0.1811 } },
      { q: 0.95, m: { c: 229.947, a: -0.1378, h: -0.7464, w: 0.2575 }, f: { c: 67.464, a: 0.4353, h: 0.1004, w: 0.1284 } },
    ],
  },
  {
    id: "o2Pulse",
    label: "O2-Puls",
    unit: "ml/beat",
    category: "Hämodynamik",
    rows: [
      { q: 0.05, m: { c: -5.679, a: -0.0278, h: 0.0768, w: 0.0615 }, f: { c: -10.063, a: 0.0191, h: 0.0813, w: 0.0582 } },
      { q: 0.1, m: { c: 7.658, a: -0.0523, h: 0.0161, w: 0.0552 }, f: { c: -3.91, a: 0.0037, h: 0.0476, w: 0.0656 } },
      { q: 0.5, m: { c: 1.475, a: -0.0613, h: 0.0621, w: 0.0724 }, f: { c: -1.72, a: -0.0008, h: 0.0512, w: 0.0547 } },
    ],
  },
  {
    id: "spo2Rest",
    label: "SpO2 Ruhe",
    unit: "%",
    category: "Atemmechanik",
    rows: [
      { q: 0.05, m: { c: 111.804, a: -0.0711, h: -0.11, w: 0.0492 }, f: { c: 112.044, a: -0.0706, h: -0.0905, w: 0.0017 } },
      { q: 0.1, m: { c: 108.105, a: -0.0656, h: -0.0682, w: 0.0135 }, f: { c: 108.617, a: -0.0279, h: -0.0707, w: -0.0099 } },
      { q: 0.5, m: { c: 100.694, a: -0.0293, h: -0.0146, w: -0.0014 }, f: { c: 98.026, a: -0.0256, h: 0.0082, w: -0.0198 } },
    ],
  },
  {
    id: "peakSpo2",
    label: "peak SpO2",
    unit: "%",
    category: "Atemmechanik",
    rows: [
      { q: 0.05, m: { c: 89.519, a: -0.0239, h: 0.0531, w: -0.0335 }, f: { c: 97.01, a: 0.0032, h: -0.0058, w: -0.0095 } },
      { q: 0.1, m: { c: 94.172, a: -0.0108, h: 0.0222, w: -0.0266 }, f: { c: 99.612, a: 0.0001, h: -0.0245, w: 0.0074 } },
      { q: 0.5, m: { c: 97.481, a: -0.0019, h: -0.0004, w: -0.0097 }, f: { c: 98.608, a: 0.0024, h: -0.0092, w: -0.0004 } },
    ],
  },
  {
    id: "peakVe",
    label: "peak VE",
    unit: "l/min",
    category: "Atemmechanik",
    rows: [
      { q: 0.05, m: { c: -55.266, a: -0.1498, h: 0.5856, w: 0.1635 }, f: { c: 24.114, a: -0.1395, h: 0.046, w: 0.2099 } },
      { q: 0.1, m: { c: -4.167, a: -0.2376, h: 0.2719, w: 0.3171 }, f: { c: 16.182, a: -0.1459, h: 0.1244, w: 0.1834 } },
      { q: 0.5, m: { c: 13.148, a: -0.5809, h: 0.4103, w: 0.2887 }, f: { c: -1.896, a: -0.2959, h: 0.3516, w: 0.1876 } },
    ],
  },
  {
    id: "peakAf",
    label: "peak AF",
    unit: "1/min",
    category: "Atemmechanik",
    rows: [
      { q: 0.05, m: { c: 48.983, a: -0.0683, h: -0.1616, w: 0.0387 }, f: { c: 42.366, a: -0.034, h: -0.1346, w: 0.0393 } },
      { q: 0.1, m: { c: 37.101, a: -0.0627, h: -0.1024, w: 0.073 }, f: { c: 31.646, a: -0.0255, h: -0.05, w: 0.0097 } },
      { q: 0.5, m: { c: 40.709, a: -0.0741, h: -0.058, w: 0.0289 }, f: { c: 47.645, a: -0.0983, h: -0.1087, w: 0.0551 } },
    ],
  },
  {
    id: "peakVt",
    label: "peak Vt",
    unit: "l",
    category: "Atemmechanik",
    rows: [
      { q: 0.05, m: { c: 1.438, a: -0.0065, h: 0.0087, wm2: -3235.1726 }, f: { c: -0.248, a: -0.0018, h: 0.0095, w: 0.0031 } },
      { q: 0.1, m: { c: 0.225, a: -0.0071, h: 0.0165, wm2: -3148.0381 }, f: { c: -0.439, a: -0.0035, h: 0.0117, w: 0.0028 } },
      { q: 0.5, m: { c: -2.363, a: -0.0061, h: 0.0288, w: 0.0049 }, f: { c: -0.453, a: -0.004, h: 0.0126, w: 0.0068 } },
    ],
  },
  {
    id: "veVco2Rest",
    label: "VE/VCO2 Ruhe",
    unit: "",
    category: "Gasaustausch und Totraum",
    rows: [
      { q: 0.5, m: { c: 12.136, a: 0.1665, h: 0.0904, w: -0.0298 }, f: { c: 8.338, a: 0.0212, h: 0.138, w: -0.0086 } },
      { q: 0.9, m: { c: 19.907, a: 0.318, h: 0.0212, w: 0.0019 }, f: { c: 1.295, a: 0.0498, h: 0.2073, w: -0.017 } },
      { q: 0.95, m: { c: 36.294, a: 0.309, h: -0.0537, w: -0.0094 }, f: { c: 25.919, a: 0.0339, h: 0.1002, w: -0.0727 } },
    ],
  },
  {
    id: "veVco2At",
    label: "VE/VCO2 @AT",
    unit: "",
    category: "Gasaustausch und Totraum",
    rows: [
      { q: 0.5, m: { c: 25.288, a: 0.1203, h: -0.0387, w: 0.0193 }, f: { c: 25.447, a: 0.009, h: -0.012, w: 0.0346 } },
      { q: 0.9, m: { c: 28.253, a: 0.1495, h: -0.0501, w: 0.0346 }, f: { c: 24.042, a: 0.0676, h: 0.0239, w: -0.0149 } },
      { q: 0.95, m: { c: 41.071, a: 0.1097, h: -0.1295, w: 0.0832 }, f: { c: 39.326, a: 0.0349, h: -0.0581 } },
    ],
  },
  {
    id: "veVco2Slope",
    label: "VE vs. VCO2 slope",
    unit: "",
    category: "Gasaustausch und Totraum",
    rows: [
      { q: 0.5, m: { c: 24.052, a: 0.0994, h: -0.0442, w: 0.0319 }, f: { c: 19.105, a: 0.0396, h: 0.0001, w: 0.0467 } },
      { q: 0.9, m: { c: 36.131, a: 0.1546, h: -0.0983, w3: 0.000004 }, f: { c: 33.078, a: -0.0079, h: -0.0293, w: 0.0207 } },
      { q: 0.95, m: { c: 40.612, a: 0.1035, h: -0.1248, w: 0.0744 }, f: { c: 37.445, a: 0.022, h: -0.0474, w: -0.0018 } },
    ],
  },
  {
    id: "petco2Rest",
    label: "petCO2 Ruhe",
    unit: "mmHg",
    category: "Gasaustausch und Totraum",
    rows: [
      { q: 0.05, m: { c: 39.987, a: -0.1418, h: -0.0364, w: 0.0245 }, f: { c: 23.998, a: -0.0046, h: 0.0051, w: 0.0437 } },
      { q: 0.1, m: { c: 43.2, a: -0.0778, h: -0.0543, w: 0.003 }, f: { c: 36.342, a: 0.0003, h: -0.0547, w: 0.0304 } },
      { q: 0.5, m: { c: 35.701, a: -0.0807, h: -0.0038, w: 0.0307 }, f: { c: 28.43, a: 0.0517, h: 0.0152, w: -0.0103 } },
    ],
  },
  {
    id: "paetco2Rest",
    label: "p(a'-et)CO2 Ruhe",
    unit: "mmHg",
    category: "Gasaustausch und Totraum",
    rows: [
      { q: 0.5, m: { c: -8.384, a: 0.0295, h: 0.0555, w: 0.0034 }, f: { c: -7.422, a: 0.0295, h: 0.0555, w: 0.0034 } },
      { q: 0.9, m: { c: -8.885, a: 0.0676, h: 0.0769, w: -0.0187 }, f: { c: -7.856, a: 0.0676, h: 0.0769, w: -0.0187 } },
      { q: 0.95, m: { c: 6.936, a: 0.032, h: -0.0116, w: 0.0127 }, f: { c: 7.217, a: 0.032, h: -0.0116, w: 0.0127 } },
    ],
  },
  {
    id: "petco2At",
    label: "petCO2 @AT",
    unit: "mmHg",
    category: "Gasaustausch und Totraum",
    rows: [
      { q: 0.05, m: { c: 11.744, a: -0.0776, h: 0.2008, w: -0.0955 }, f: { c: 14.965, a: 0.0441, h: 0.0979, w: 0.0016 } },
      { q: 0.1, m: { c: 26.809, a: -0.0913, h: 0.1075, w: -0.0517 }, f: { c: 34.741, a: 0.0073, h: -0.0061, w: 0.0128 } },
      { q: 0.5, m: { c: 41.734, a: -0.1081, h: 0.0444, w: -0.0298 }, f: { c: 38.9, a: 0.0174, h: 0.0102, w: -0.0369 } },
    ],
  },
  {
    id: "peakPaetco2",
    label: "peak p(a'-et)CO2",
    unit: "mmHg",
    category: "Gasaustausch und Totraum",
    rows: [
      { q: 0.5, m: { c: -13.638, a: 0.1052, h: 0.0401, w: -0.0061 }, f: { c: -11.309, a: 0.1052, h: 0.0401, w: -0.0061 } },
      { q: 0.9, m: { c: -10.694, a: 0.1219, h: 0.0454, w: -0.0115 }, f: { c: -8.518, a: 0.1219, h: 0.0454, w: -0.0115 } },
      { q: 0.95, m: { c: 6.953, a: 0.1096, h: -0.0333, w: -0.0192 }, f: { c: 6.415, a: 0.1096, h: -0.0333, w: -0.0192 } },
    ],
  },
  {
    id: "vdvtRest",
    label: "VD/VT Ruhe",
    unit: "",
    category: "Gasaustausch und Totraum",
    rows: [
      { q: 0.5, m: { c: -0.452, a: 0.0019, h: 0.0034, w: 0.0001 }, f: { c: -0.473, a: 0.0019, h: 0.0034, w: 0.0001 } },
      { q: 0.9, m: { c: -0.168, a: 0.0017, h: 0.0026, w: -0.0004 }, f: { c: -0.211, a: 0.0017, h: 0.0026, w: -0.0004 } },
      { q: 0.95, m: { c: -0.318, a: 0.0022, h: 0.003, w: 0.0007 }, f: { c: -0.35, a: 0.0022, h: 0.003, w: 0.0007 } },
    ],
  },
  {
    id: "peakVdvt",
    label: "peak VD/VT",
    unit: "",
    category: "Gasaustausch und Totraum",
    rows: [
      { q: 0.5, m: { c: -0.223, a: 0.0026, h: 0.0013, w: 0.0001 }, f: { c: -0.194, a: 0.0026, h: 0.0013, w: 0.0001 } },
      { q: 0.9, m: { c: -0.035, a: 0.0023, h: 0.0008, w: 0.0003 }, f: { c: -0.038, a: 0.0023, h: 0.0008, w: 0.0003 } },
      { q: 0.95, m: { c: 0.384, a: 0.0025, h: -0.0013, w: 0.0002 }, f: { c: 0.354, a: 0.0025, h: -0.0013, w: 0.0002 } },
    ],
  },
  {
    id: "paeto2Rest",
    label: "p(a'-et)O2 Ruhe",
    unit: "mmHg",
    category: "O2-abhängige Parameter",
    rows: [
      { q: 0.05, m: { c: 4.1, a: -0.31915, h: -0.113, w: -0.0985 }, f: { c: 4.1, a: -0.31915, h: -0.113, w: -0.0985 } },
      { q: 0.1, m: { c: 19.674, a: -0.3414, h: -0.2018, w: -0.073 }, f: { c: 19.674, a: -0.3414, h: -0.2018, w: -0.073 } },
      { q: 0.5, m: { c: 1.086, a: -0.3098, h: -0.0234, w: -0.0997 }, f: { c: 1.086, a: -0.3098, h: -0.0234, w: -0.0997 } },
      { q: 0.9, m: { c: 9.557, a2: -0.00003, h: -0.0332, w: -0.1658 }, f: { c: 9.557, a2: -0.00003, h: -0.0332, w: -0.1658 } },
      { q: 0.95, m: { c: -2.761, a2: -0.0003, h: 0.0542, w: -0.1924 }, f: { c: -2.761, a2: -0.0003, h: 0.0542, w: -0.1924 } },
    ],
  },
  {
    id: "peakPaeto2",
    label: "peak p(a'-et)O2",
    unit: "mmHg",
    category: "O2-abhängige Parameter",
    rows: [
      { q: 0.05, m: { c: -10.376, a: -0.1639, h: 0.0072, w: -0.2184 }, f: { c: -10.376, a: -0.1639, h: 0.0072, w: -0.2184 } },
      { q: 0.1, m: { c: 1.313, a: -0.1953, h: -0.0365, w: -0.2182 }, f: { c: 1.313, a: -0.1953, h: -0.0365, w: -0.2182 } },
      { q: 0.5, m: { c: 23.48, a: -0.1747, h: -0.1658, w: -0.0982 }, f: { c: 23.48, a: -0.1747, h: -0.1658, w: -0.0982 } },
      { q: 0.9, m: { c: 15.35, a: -0.1292, h: -0.1043, w: -0.06 }, f: { c: 15.35, a: -0.1292, h: -0.1043, w: -0.06 } },
      { q: 0.95, m: { c: -11.009, a: -0.0865, h: 0.0535, w: -0.0661 }, f: { c: -11.009, a: -0.0865, h: 0.0535, w: -0.0661 } },
    ],
  },
  {
    id: "aado2Rest",
    label: "AaDO2 Ruhe",
    unit: "mmHg",
    category: "O2-abhängige Parameter",
    rows: [
      { q: 0.5, m: { c: -3.336, a: 0.259, h: -0.0107, w: 0.184 }, f: { c: -3.336, a: 0.259, h: -0.0107, w: 0.184 } },
      { q: 0.9, m: { c: -37.828, a: 0.2285, h: 0.3589, w: -0.0135 }, f: { c: -37.828, a: 0.2285, h: 0.3589, w: -0.0135 } },
      { q: 0.95, m: { c: 8.87, a: 0.1825, h: 0.091, w: 0.0516 }, f: { c: 8.87, a: 0.1825, h: 0.091, w: 0.0516 } },
    ],
  },
  {
    id: "peakAado2",
    label: "peak AaDO2",
    unit: "mmHg",
    category: "O2-abhängige Parameter",
    rows: [
      { q: 0.5, m: { c: -2.168, a: 0.0501, h: 0.0696, w: 0.1357 }, f: { c: -2.168, a: 0.0501, h: 0.0696, w: 0.1357 } },
      { q: 0.9, m: { c: -2.26, a: 0.0604, h: 0.0991, w: 0.1778 }, f: { c: -2.26, a: 0.0604, h: 0.0991, w: 0.1778 } },
      { q: 0.95, m: { c: 19.399, a: 0.0923, h: -0.0107, w: 0.164 }, f: { c: 19.399, a: 0.0923, h: -0.0107, w: 0.164 } },
    ],
  },
  {
    id: "pao2Rest",
    label: "pa'O2 Ruhe",
    unit: "mmHg",
    category: "Blutgase",
    rows: [
      { q: 0.05, m: { c: 98.843, a: -0.2741, h: -0.095, w: -0.0243 }, f: { c: 97.902, a: -0.2741, h: -0.095, w: -0.0243 } },
      { q: 0.1, m: { c: 137.576, a: -0.2837, h: -0.3009, w: -0.0146 }, f: { c: 137.454, a: -0.2837, h: -0.3009, w: -0.0146 } },
      { q: 0.5, m: { c: 104.519, a: -0.2761, h: 0.0013, w: -0.1256 }, f: { c: 105.871, a: -0.2761, h: 0.0013, w: -0.1256 } },
    ],
  },
  {
    id: "peakPao2",
    label: "peak pa'O2",
    unit: "mmHg",
    category: "Blutgase",
    rows: [
      { q: 0.05, m: { c: 146.25, a: -0.1978, h: -0.2669, w: -0.1078 }, f: { c: 147.876, a: -0.1978, h: -0.2669, w: -0.1078 } },
      { q: 0.1, m: { c: 118.326, a: -0.1542, h: -0.0916, w: -0.1398 }, f: { c: 121.525, a: -0.1542, h: -0.0916, w: -0.1398 } },
      { q: 0.5, m: { c: 114.483, a: -0.0771, h: -0.0533, w: -0.113 }, f: { c: 115.996, a: -0.0771, h: -0.0533, w: -0.113 } },
    ],
  },
  {
    id: "paco2Rest",
    label: "pa'CO2 Ruhe",
    unit: "mmHg",
    category: "Blutgase",
    rows: [
      { q: 0.05, m: { c: 34.601, a: 0.017, h: -0.0148, w: -0.0006 }, f: { c: 33.49, a: 0.017, h: -0.0148, w: -0.0006 } },
      { q: 0.1, m: { c: 33.403, a: -0.012, h: 0.0064, w: -0.0028 }, f: { c: 32.355, a: -0.012, h: 0.0064, w: -0.0028 } },
      { q: 0.5, m: { c: 33.239, a: -0.0053, h: 0.0276, w: -0.0069 }, f: { c: 32.955, a: -0.0053, h: 0.0276, w: -0.0069 } },
      { q: 0.9, m: { c: 39.366, a: -0.0129, h: 0.0152, w: -0.0056 }, f: { c: 38.712, a: -0.0129, h: 0.0152, w: -0.0056 } },
      { q: 0.95, m: { c: 35.489, a: 0.0114, h: 0.0443, w: -0.0213 }, f: { c: 34.599, a: 0.0114, h: 0.0443, w: -0.0213 } },
    ],
  },
  {
    id: "peakPaco2",
    label: "peak pa'CO2",
    unit: "mmHg",
    category: "Blutgase",
    rows: [
      { q: 0.05, m: { c: 44.517, a: 0.0288, h: -0.0815, w: -0.0048 }, f: { c: 44.915, a: 0.0288, h: -0.0815, w: -0.0048 } },
      { q: 0.1, m: { c: 38.824, a: 0.0139, h: -0.035, w: -0.009 }, f: { c: 39.594, a: 0.0139, h: -0.035, w: -0.009 } },
      { q: 0.5, m: { c: 45.847, a: -0.0026, h: -0.0253, w: -0.0503 }, f: { c: 45.953, a: -0.0026, h: -0.0253, w: -0.0503 } },
      { q: 0.9, m: { c: 47.991, a: -0.0027, h: -0.0081, w: -0.045 }, f: { c: 47.595, a: -0.0027, h: -0.0081, w: -0.045 } },
      { q: 0.95, m: { c: 52.276, a: -0.0166, h: -0.0313, w: -0.0139 }, f: { c: 51.072, a: -0.0166, h: -0.0313, w: -0.0139 } },
    ],
  },
  {
    id: "oues",
    label: "OUES",
    unit: "",
    category: "Slopes",
    rows: [
      { q: 0.05, m: { c: 54.7, a: -9.82, h: 4.42, w: 11.74, bb: -227, cs: -169, f: 180.72 }, f: { c: -727, a: -6.98, h: 11.82, w: 6.56, bb: -47.65, cs: -10.65, f: 15.29 } },
      { q: 0.5, m: { c: 907.7, a: -11.51, h: 5.67, w: 8.62, bb: -49.99, cs: -214.53, f: 172.97 }, f: { c: -182.4, a: -8.89, h: 10.12, w: 10.51, bb: -117.65, cs: -21.45, f: 40.31 } },
      { q: 0.95, m: { c: -2380, a: -13.97, h: 34.48, w: 9.54, bb: -251.11, cs: -523.24, f: -0.47 }, f: { c: 36.5, a: -18.47, h: 15.55, w: 12.63, bb: -317.24, cs: -91.98, f: 13.47 } },
    ],
  },
  {
    id: "vo2WrSlope",
    label: "VO2–WR slope",
    unit: "",
    category: "Slopes",
    rows: [
      { q: 0.05, m: { c: 9.31, a: -0.02, w: -0.01, f: 0.17 }, f: { c: 7.28, a: -0.01, w: 0.02, f: -0.04 } },
      { q: 0.5, m: { c: 9.63, a: -0.01, w: 0.01, f: 0.07 }, f: { c: 8.82, a: 0.01, w: 0.01, f: -0.1 } },
      { q: 0.95, m: { c: 9.98, a: -0.003, w: 0.01, f: 0.17 }, f: { c: 10.61, a: 0.02, w: 0.01, f: -0.23 } },
    ],
  },
  {
    id: "hrVo2Slope",
    label: "HR–VO2 slope",
    unit: "",
    category: "Slopes",
    rows: [
      // coefficients pre-scaled by 1000
      { q: 0.05, m: { c: 68.6, a: -0.1, h: -0.1, w: -0.2, bb: -1.6, f: 0.4 }, f: { c: 89.7, a: -0.1, h: -0.2, w: -0.4, bb: -2.1, f: 2.7 } },
      { q: 0.5, m: { c: 74.3, a: -0.1, w: -0.3, bb: -3.9, f: -0.6 }, f: { c: 132.7, a: -0.1, h: -0.3, w: -0.4, bb: -4.2, f: 2.7 } },
      { q: 0.95, m: { c: 79.5, a: -0.1, h: 0.23, w: -0.5, bb: -2, f: -5.1 }, f: { c: 227.9, a: 0.1, h: -0.8, w: -0.5, bb: -10, f: 3.8 } },
    ],
  },
];

export function isDemographicsComplete(d: Demographics): boolean {
  return (
    d.age !== null && d.age > 0 &&
    d.sex !== null &&
    d.heightCm !== null && d.heightCm > 0 &&
    d.weightKg !== null && d.weightKg > 0
  );
}

export function evaluateCoefs(coefs: Coefs, d: Demographics): number {
  const A = d.age ?? 0;
  const H = d.heightCm ?? 0;
  const W = d.weightKg ?? 0;
  const female = d.sex === "female" ? 1 : 0;
  let v = coefs.c ?? 0;
  if (coefs.a) v += coefs.a * A;
  if (coefs.a2) v += coefs.a2 * A * A;
  if (coefs.a3) v += coefs.a3 * A ** 3;
  if (coefs.h) v += coefs.h * H;
  if (coefs.w) v += coefs.w * W;
  if (coefs.w3) v += coefs.w3 * W ** 3;
  if (coefs.wm2) v += coefs.wm2 * W ** -2;
  if (coefs.bb) v += coefs.bb * (d.betaBlockers ? 1 : 0);
  if (coefs.cs) v += coefs.cs * (d.currentSmoker ? 1 : 0);
  if (coefs.f) v += coefs.f * female;
  return v;
}

export function predictParameter(
  param: ShipParameter,
  d: Demographics,
): Record<number, number> {
  const key = d.sex === "female" ? "f" : "m";
  const out: Record<number, number> = {};
  for (const row of param.rows) {
    out[row.q] = evaluateCoefs(row[key], d);
  }
  return out;
}

export function getParameter(id: string): ShipParameter | undefined {
  return SHIP_PARAMETERS.find((p) => p.id === id);
}

export interface ProtocolSuggestion {
  predictedPeakLoadW: number | null;
  standardWPerMin: number | null;
  deconditionedWPerMin: number | null;
}

const roundToNearest5 = (x: number) => Math.round(x / 5) * 5;

export function suggestProtocol(d: Demographics): ProtocolSuggestion {
  if (!isDemographicsComplete(d)) {
    return { predictedPeakLoadW: null, standardWPerMin: null, deconditionedWPerMin: null };
  }
  const peakLoad = predictParameter(getParameter("maxLeistung")!, d)[0.5];
  const standard = roundToNearest5(peakLoad / 10);
  return {
    predictedPeakLoadW: peakLoad,
    standardWPerMin: standard,
    deconditionedWPerMin: roundToNearest5(standard * 0.8),
  };
}

export interface ReferenceRow {
  key: string;
  label: string;
  group: string | null;
  predicted: number | null;
  lln: number | null;
  uln: number | null;
}

const fmtLabel = (label: string, unit: string) =>
  unit ? `${label} (${unit})` : label;

/**
 * Key-parameter summary table in the shape of "CPET tables.xlsx":
 * columns Parameter | Predicted | LLN | ULN, with grouped section rows.
 * Predicted = 0.50 quantile, LLN = 0.05, ULN = 0.95 where available.
 */
export function buildReferenceTable(d: Demographics): ReferenceRow[] {
  if (!isDemographicsComplete(d)) return [];
  const q = (id: string, quantile: number): number | null => {
    const p = getParameter(id);
    if (!p) return null;
    return predictParameter(p, d)[quantile] ?? null;
  };
  const W = d.weightKg ?? 1;
  const peakVo2Pred = q("peakVo2", 0.5);
  const peakVo2Lln = q("peakVo2", 0.05);
  const protocol = suggestProtocol(d);
  const rows: ReferenceRow[] = [
    { key: "workrate", label: "Workrate (W/min)", group: null, predicted: protocol.standardWPerMin, lln: null, uln: null },
    { key: "load", label: fmtLabel("Load", "W"), group: null, predicted: q("maxLeistung", 0.5), lln: q("maxLeistung", 0.05), uln: null },
    { key: "vo2-w-slope", label: "VO2-W slope", group: null, predicted: q("vo2WrSlope", 0.5), lln: q("vo2WrSlope", 0.05), uln: q("vo2WrSlope", 0.95) },
    { key: "peak-vo2-mlkg", label: "Peak VO2 (ml/kg/min)", group: "Aerobic Performance", predicted: peakVo2Pred !== null ? peakVo2Pred / W : null, lln: peakVo2Lln !== null ? peakVo2Lln / W : null, uln: null },
    { key: "peak-vo2-l", label: "Peak VO2 (L/min)", group: "Aerobic Performance", predicted: peakVo2Pred !== null ? peakVo2Pred / 1000 : null, lln: peakVo2Lln !== null ? peakVo2Lln / 1000 : null, uln: null },
    { key: "vo2-vt1", label: "VO2 at VT1 (L/min)", group: "Aerobic Performance", predicted: q("vo2At", 0.5) !== null ? q("vo2At", 0.5)! / 1000 : null, lln: q("vo2At", 0.05) !== null ? q("vo2At", 0.05)! / 1000 : null, uln: null },
    { key: "ve-max", label: fmtLabel("VE max", "l/min"), group: "Respiratory", predicted: q("peakVe", 0.5), lln: q("peakVe", 0.05), uln: null },
    { key: "ve-vco2-slope", label: "VE-VCO2 slope", group: "Respiratory", predicted: q("veVco2Slope", 0.5), lln: null, uln: q("veVco2Slope", 0.95) },
  ];
  if (d.fev1 !== null && d.fev1 > 0) {
    rows.push({ key: "mvv", label: fmtLabel("MVV", "l/min"), group: "Respiratory", predicted: d.fev1 * 35, lln: null, uln: null });
  }
  rows.push(
    { key: "hr-max", label: fmtLabel("HR max", "1/min"), group: "Cardiac", predicted: q("hrMax", 0.5), lln: q("hrMax", 0.05), uln: q("hrMax", 0.95) },
    { key: "hr-vo2-slope", label: "HR-VO2 slope", group: "Cardiac", predicted: q("hrVo2Slope", 0.5), lln: q("hrVo2Slope", 0.05), uln: q("hrVo2Slope", 0.95) },
  );
  return rows;
}

export function formatValue(v: number | null): string {
  if (v === null || !Number.isFinite(v)) return "—";
  const abs = Math.abs(v);
  if (abs >= 100) return v.toFixed(0);
  if (abs >= 10) return v.toFixed(1);
  return v.toFixed(2);
}
