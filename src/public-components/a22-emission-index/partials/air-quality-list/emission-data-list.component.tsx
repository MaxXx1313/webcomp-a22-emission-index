// SPDX-FileCopyrightText: 2025 NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Component, Element, Event, EventEmitter, forceUpdate, h, Host, Prop, State, Watch } from "@stencil/core";
import { prepareSearchString } from "../../../../utils/quickSearch";
import { LanguageDataService } from "../../../../data/language/language-data-service";
import { getLayoutClass, ViewLayout } from "../../../../utils/breakpoints";
import { StencilComponent } from "../../../../utils/StencilComponent";
import { EmissionCluster, EmissionData } from "../../../../data/emissions/EmissionData";

/**
 * (INTERNAL)
 */
@Component({
  tag: 'noi-emission-data-list',
  styleUrl: 'emission-data-list.css',
  scoped: true,
})
export class EmissionDataListComponent implements StencilComponent {

  @Prop({mutable: true})
  stationArr: EmissionCluster[] | null = null;

  @Prop({mutable: true})
  idSelected: string = null;

  @Prop({mutable: true})
  layout: ViewLayout;

  @State()
  searchString: string = null;

  @State()
  stationArrFiltered: EmissionCluster[] = [];

  @Event()
  itemClick: EventEmitter<EmissionCluster>;

  @Element() el: HTMLElement;

  languageService: LanguageDataService;

  constructor() {
    this._renderItem = this._renderItem.bind(this);
    this._onLanguageChanged = this._onLanguageChanged.bind(this);

    this.languageService = LanguageDataService.getInstance();
  }

  connectedCallback() {
    this.languageService.onLanguageChange.bind(this._onLanguageChanged);
  }

  disconnectedCallback() {
    this.languageService.onLanguageChange.unbind(this._onLanguageChanged);
  }

  _onLanguageChanged() {
    forceUpdate(this.el);
  }

  filterData(searchString: string) {
    this.searchString = searchString;
  }

  @Watch('searchString')
  @Watch('stationArr')
  onDataChange() {
    if ( !this.searchString) {
      this.stationArrFiltered = this.stationArr;
      return;
    }

    const searchToken = prepareSearchString(this.searchString);
    this.stationArrFiltered = [];
    for (const wc of this.stationArr) {
      const wcToken = prepareSearchString(wc.stations[0].station.sname);
      if (wcToken.includes(searchToken)) {
        this.stationArrFiltered.push(wc);
      }
    }
  }

  render() {
    return <Host class={getLayoutClass(this.layout)}>
      <div class="title-wrapper">
        <div class="title ellipsis">
          <noi-icon class="title__icon" name="stations"></noi-icon>
          <span class="title__text">{this.languageService.translate('app.list.title')}</span>
        </div>
        <noi-input class="title__search"
                   placeholder={this.languageService.translate('app.list.search.placeholder')}
                   onValueChange={v => this.filterData(v.detail)}></noi-input>
      </div>
      <div class="list">
        {this.stationArrFiltered.map(this._renderItem)}
        {this.stationArrFiltered.length ? '' :
          <div class="no-data">{this.languageService.translate('app.list.empty')}</div>}
      </div>
    </Host>
  }

  _renderItem(cluster: EmissionCluster) {

    const station = cluster.stations[0];

    let itemClass = 'item';
    if (this.idSelected === station.station.scode) {
      itemClass += ' item--selected';
    }
    return (<button type="button"
                    class={itemClass}
                    onClick={() => this.itemClick.emit(cluster)}>
      <div class="item__wrapper">
        <div class={'item__box level--' + station.level}></div>
        <div class="item__inner">
          <div class="item__title">{station.station.sname}</div>
          <div class="item__values">
            <span class="item__values-label">{this.languageService.translate('app.parameter.nox')} </span>
            <span class="item__values-value">{this.languageService.translate('app.air.quality--' + station.nox?.mvalue)}</span>
          </div>
          <div class="item__values">
          <span class="item__values-label">{this.languageService.translate('app.parameter.co2')} </span>
          <span class="item__values-value">{this.languageService.translate('app.air.quality--' + station.co2?.mvalue)}</span>
        </div>
      </div>
      <div class=" item__date">{station.co2?.mvalidtime}</div>
    </div>
  </button>)
    ;
  }
}
