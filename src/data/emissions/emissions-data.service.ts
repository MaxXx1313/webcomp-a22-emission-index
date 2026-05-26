// SPDX-FileCopyrightText: 2025 NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later


// origin is used to track usage and traffic patterns
import { ListDataResponse } from "../ListResponse";
import { buildUrl } from "../../utils/url";
import { getAssetPath } from "../../utils/asset-path";
import { EmissionData, EmissionData_Flat, EmissionDataLevel } from "./EmissionData";

const ORIGIN = 'webcomp-brennerlec';

export class EmissionsDataService {

  getRoutePath() {
    const dataPath = getAssetPath('data_a22.json');
    // console.log('[WebcamDataService] dataPath', dataPath);
    return fetch(dataPath)
      .then(r => r.json() as Promise<Array<{ lat: number, lng: number }>>);
  }

  getEmission(): Promise<EmissionData[]> {
    // return fetch(buildUrl(`https://mobility.api.opendatahub.testingmachine.eu/v2/flat/TrafficSensor/CO2-emissions-impact,NOx-emissions-dimpact/latest`, {
    return fetch(buildUrl(`https://mobility.api.opendatahub.com/v2/flat/TrafficSensor/CO2-emissions-impact,NOx-emissions-impact/latest`, {
      origin: ORIGIN,
      limit: -1,
    }))
      .then(r => r.json() as Promise<ListDataResponse<EmissionData_Flat>>)
      .then(r => r.data)
      .then(_reduceData);
  }

}


function _reduceData(data: EmissionData_Flat[]): EmissionData[] {

  const _stationHash: { [id: string]: EmissionData } = {};
  for (const d of data) {
    if (!_stationHash[d.scode]) {
      _stationHash[d.scode] = {
        coordinate: {
          lat: d.scoordinate.y,
          lng: d.scoordinate.x,
        },
        level: '' as any,
        station: {
          scode: d.scode,
          stype: d.stype,
          sname: d.sname,
          sorigin: d.sorigin,
          scoordinate: d.scoordinate,
        },
      };
    }

    switch (d.tname) {
      case 'CO2-emissions-impact':
        if (_stationHash[d.scode].co2) {
          console.warn('Duplicated co2 data for station: ', d.scode);
        }
        _stationHash[d.scode].co2 = {
          tname: d.tname,
          tdescription: d.tdescription,
          mvalue: d.mvalue,
          mvalidtime: d.mvalidtime,
        };
        break;

      case 'NOx-emissions-impact':
        if (_stationHash[d.scode].nox) {
          console.warn('Duplicated nox data for station: ', d.scode);
        }
        _stationHash[d.scode].nox = {
          tname: d.tname,
          tdescription: d.tdescription,
          mvalue: d.mvalue,
          mvalidtime: d.mvalidtime,
        };
        break;
      default:
        console.warn('Unknown data type: ', d.tname);
    }
  }

  const stationArr = Object.values(_stationHash);
  for (const s of stationArr) {
    s.level = _calculateStationLevel(s);
  }
  return stationArr;
}

const _levels_asc: EmissionDataLevel[] = [
  'low',
  'medium',
  'high',
];

function _calculateStationLevel(station: EmissionData): EmissionData['level'] {
  const levels = [
    station.nox?.mvalue,
    station.co2?.mvalue,
  ].map(v => _levels_asc.indexOf(v))
    .filter(v => v >= 0);
  const maxLevel = Math.max(0, ...levels);
  return _levels_asc[maxLevel];
}
