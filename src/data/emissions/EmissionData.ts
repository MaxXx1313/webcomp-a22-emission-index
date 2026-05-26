// SPDX-FileCopyrightText: 2025 NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later


import { Coordinate, Datatype, Measurement, Station } from "../types-v1-common";
import { LatLngExpression } from "leaflet";

export type EmissionDataLevel = 'low' | 'medium' | 'high';
export type EmissionDataType = 'CO2-emissions-impact' | 'NOx-emissions-impact';

export type EmissionData_Flat =
  Datatype<EmissionDataType, EmissionDataLevel>
  & Measurement<EmissionDataLevel>
  & Station;

// & Provenance & Parent


/**
 *
 */
export interface EmissionData {
  coordinate: LatLngExpression;
  level: EmissionDataLevel;

  station: {
    scode: string;
    scoordinate: Coordinate;
    sname: string;
    sorigin: "A22" | string;
    stype: "TrafficSensor" | string;
  };

  nox?: {
    tdescription: string;
    tname: EmissionDataType;
    mvalidtime: string;
    mvalue: EmissionDataLevel;
  };

  co2?: {
    tdescription: string;
    tname: EmissionDataType;
    mvalidtime: string;
    mvalue: EmissionDataLevel;
  };
}
