// SPDX-FileCopyrightText: 2025 NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later



// origin is used to track usage and traffic patterns
import { ListDataResponse } from "../ListResponse";

const ORIGIN = 'webcomp-brennerlec';

export class EmissionsDataService {

  getEmission() {
    return fetch(buildUrl(`https://mobility.api.opendatahub.testingmachine.eu/v2/flat/TrafficSensor/CO2-emissions-impact,NOx-emissions-dimpact/latest`, {
      origin: ORIGIN,
      limit: '10',
    }))
      .then(r => r.json() as Promise<ListDataResponse<any>>) // TODO
      .then(r => r.data);
  }

}

function buildUrl(base: string, query?: { [key: string]: any }): string {
  if (!query) {
    return base;
  }
  const url = new URL(base);
  for (const k in query) {
    url.searchParams.append(k, query[k]);
  }
  return url.toString();
}



