// SPDX-FileCopyrightText: 2025 NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// mocks should come before other imports
import "../../../../mocks";

import { h } from '@stencil/core';
import { newSpecPage } from "@stencil/core/testing";
import { EmissionDataListComponent } from "./emission-data-list.component";

describe('noi-emission-data-list', () => {
  it('should render component', async () => {

    const page = await newSpecPage({
      components: [EmissionDataListComponent],
      template: () => (<noi-emission-data-list layout="desktop"></noi-emission-data-list>),
    });

    expect(page.root.classList.contains('layout')).toBe(true);
  });

  it('should render layout class: desktop', async () => {
    const page = await newSpecPage({
      components: [EmissionDataListComponent],
      template: () => (<noi-emission-data-list layout="desktop"></noi-emission-data-list>),
    });

    expect(page.root.classList.contains('layout--desktop')).toBe(true);
  });

  it('should render layout class: tablet', async () => {

    const page = await newSpecPage({
      components: [EmissionDataListComponent],
      template: () => (<noi-emission-data-list layout="tablet"></noi-emission-data-list>),
    });

    expect(page.root.classList.contains('layout--tablet')).toBe(true);
  });

  it('should render layout class: mobile', async () => {
    const page = await newSpecPage({
      components: [EmissionDataListComponent],
      template: () => (<noi-emission-data-list layout="mobile"></noi-emission-data-list>),
    });

    expect(page.root.classList.contains('layout--mobile')).toBe(true);
  });
});
