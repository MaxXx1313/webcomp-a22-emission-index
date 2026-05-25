// SPDX-FileCopyrightText: 2025 NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later


// origin is used to track usage and traffic patterns
import { ListDataResponse } from "../ListResponse";
import { buildUrl } from "../../utils/url";
import { getAssetPath } from "../../utils/asset-path";

const ORIGIN = 'webcomp-brennerlec';

export class EmissionsDataService {

  getRoutePath() {
    const dataPath = getAssetPath('data_a22.json');
    // console.log('[WebcamDataService] dataPath', dataPath);
    return fetch(dataPath)
      .then(r => r.json() as Promise<Array<{ lat: number, lng: number }>>);
  }

  getEmission() {
    // return fetch(buildUrl(`https://mobility.api.opendatahub.testingmachine.eu/v2/flat/TrafficSensor/CO2-emissions-impact,NOx-emissions-dimpact/latest`, {
    return fetch(buildUrl(`https://mobility.api.opendatahub.com/v2/flat/TrafficSensor/CO2-emissions-impact,NOx-emissions-dimpact/latest`, {
      origin: ORIGIN,
      limit: '10',
    }))
      .then(r => r.json() as Promise<ListDataResponse<any>>) // TODO
      .then(r => r.data);
  }

}
