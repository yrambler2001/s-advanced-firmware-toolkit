"use strict";

const patchMap = {
  "1": {
    "length": 40448,
    "stockSha256": "7f08ed0f31e066af7f738b8322679b211900b77a43d68f3da9e9550c7f47dcee",
    "patchedSha256": "1533c610b9d98fd0669607fa5f351c38fa936848b5f217dfd213aff7ca0af337",
    "edits": [
      {
        "offset": "0x88C2",
        "before": "04",
        "after": "01"
      },
      {
        "offset": "0x88C6",
        "before": "23050001230600012306000120280301",
        "after": "23210301000000000000000000000000"
      },
      {
        "offset": "0x1B1A",
        "before": "c0b1",
        "after": "18e0"
      }
    ]
  },
  "2": {
    "length": 51712,
    "stockSha256": "5e90e27210ceac59a2ec749c11e34d0d0754e58f824f75e119f070ac366e6d44",
    "patchedSha256": "77016921203d45e5c01e987790453759f278f7f9750d853cf5e850513c19518e",
    "edits": [
      {
        "offset": "0x1B5C",
        "before": "02",
        "after": "01"
      },
      {
        "offset": "0x1B62",
        "before": "000001100301",
        "after": "100301000000"
      },
      {
        "offset": "0x1B92",
        "before": "02",
        "after": "01"
      },
      {
        "offset": "0x1B98",
        "before": "000001100301",
        "after": "100301000000"
      },
      {
        "offset": "0x1BC8",
        "before": "02",
        "after": "01"
      },
      {
        "offset": "0x1BCE",
        "before": "000001100301",
        "after": "100301000000"
      }
    ]
  }
};

if (typeof module !== "undefined") module.exports = patchMap;
