// SPDX-FileCopyrightText: 2025 NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later


/**
 * iso-8601 string
 */
export type DateTimeString = string;


/**
 * Data received from api
 */
export interface Datatype {
  tname: string;
  tunit: string;
  ttype: string;
  tdescription: string;
  /**
   * Important: Nested objects are not available when you use flat as representation, refer to them directly instead.
   */
  tmeasurements: Measurement[];
}

export interface Measurement {
  mvalue: string | number | any;
  mvalidtime: DateTimeString;
  mtransactiontime: DateTimeString;
  /**
   * Distance in seconds between two measurements
   */
  mperiod: number;
  /**
   * Important: Nested objects are not available when you use flat as representation, refer to them directly instead.
   */
  mprovenance: Provenance;
}


export interface Provenance {
  prname: string;
  prversion: string;
  prlineage: string;
}

export interface Datatype {
  tname: string;
  tunit: string;
  ttype: string;
  tdescription: string;
  tmeasurements: Measurement[];
}


export interface Station {
  sname: string;
  stype: string;
  scode: string;
  sorigin: string;
  sactive: string;
  scoordinate: Coordinate;
  smetadata: any;
// sparent:Parent;
}

interface Coordinate {
  x: number
  y: number
  srid: number;
}
