// SPDX-FileCopyrightText: 2025 NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later


// origin is used to track usage and traffic patterns
import { ListDataResponse } from "../ListResponse";
import { buildUrl } from "../../utils/url";
import { getAssetPath } from "../../utils/asset-path";
import { EmissionCluster, EmissionData, EmissionData_Flat, EmissionDataLevel } from "./EmissionData";
import { LatLngLiteral } from "leaflet";

const ORIGIN = 'webcomp-brennerlec';

export class EmissionsDataService {

  getRoutePath() {
    const dataPath = getAssetPath('data_a22.json');
    // console.log('[WebcamDataService] dataPath', dataPath);
    return fetch(dataPath)
      .then(r => r.json() as Promise<Array<{ lat: number, lng: number }>>);
  }

  getEmission(): Promise<EmissionCluster[]> {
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


function _reduceData(data: EmissionData_Flat[]): EmissionCluster[] {

  const tsNow = Date.now();

  // group stations
  const _stationHash: { [id: string]: EmissionData } = {};
  for (const d of data) {

    const mDate = new Date(d.mvalidtime);
    const tsRelevant = mDate.getTime() + 2 * d.mperiod * 60 * 1000 / 10 * 24 * 7;
    if (tsNow > tsRelevant) {
      // skip old data
      continue;
    }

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


  // clusterize data
  const CLUSTER_DIST_SQR = 0.0001 * 0.0001;

  let uid = 0;
  const clusterArr: EmissionCluster[] = [];
  for (const s of stationArr) {
    let clusterFound = false;
    for (const cl of clusterArr) {
      const dist = _distSqr(s.coordinate, cl.coordinate);
      if (dist < CLUSTER_DIST_SQR) {
        // console.log('  cluster distance2: ', dist);
        clusterFound = true;
        // join cluster
        cl.stations.push(s);
        break; // < stop looking for another cluster
      }
    }
    if (!clusterFound) {
      // separate cluster
      clusterArr.push({
        coordinate: s.coordinate,
        level: '' as any, // calculate below
        stations: [s],
        uid: 'cluster-' + (uid++),
      });
    }
  }

  for (const cl of clusterArr) {
    cl.level = _calculateClusterLevel(cl.stations);
  }
  return clusterArr;
}

const _levels_asc: EmissionDataLevel[] = [
  'low',
  'medium',
  'high',
];

/**
 * rude version
 */
function _distSqr(a: LatLngLiteral, b: LatLngLiteral): number {
  return (a.lat - b.lat) * (a.lat - b.lat) + (a.lng - b.lng) * (a.lng - b.lng);
}

/**
 * @param station
 */
function _calculateClusterLevel(stations: EmissionData[]): EmissionData['level'] {
  const levels: EmissionDataLevel[] = [];
  for (const s of stations) {
    if (s.nox.mvalue) {
      levels.push(s.nox.mvalue);
    }
    if (s.co2.mvalue) {
      levels.push(s.co2.mvalue);
    }
  }

  const levelsIndex = levels.map(v => _levels_asc.indexOf(v))
    .filter(v => v >= 0);
  const maxLevel = Math.max(0, ...levelsIndex);
  return _levels_asc[maxLevel];
}


/**
 * @param station
 */
function _calculateStationLevel(station: EmissionData): EmissionData['level'] {
  const levels = [
    station.nox?.mvalue,
    station.co2?.mvalue,
  ].map(v => _levels_asc.indexOf(v))
    .filter(v => v >= 0);
  const maxLevel = Math.max(0, ...levels);
  return _levels_asc[maxLevel];
}
