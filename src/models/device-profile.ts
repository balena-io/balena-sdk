/*
Copyright 2026 Balena

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

     http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
*/

import * as errors from 'balena-errors';
import type {
	Device,
	DeviceProfileOverride,
	InjectedDependenciesParam,
} from '..';
import { mergePineOptions } from '../util';
import type {
	ODataOptionsWithoutCount,
	OptionsToResponse,
} from 'pinejs-client-core';

const getDeviceProfileModel = function (
	deps: InjectedDependenciesParam,
	getDevice: <T extends ODataOptionsWithoutCount<Device['Read']>>(
		uuidOrId: string | number,
		options?: T,
	) => Promise<OptionsToResponse<Device['Read'], T, undefined>[number]>,
) {
	const { pine } = deps;

	const setOverride = async (
		uuidOrId: string | number,
		profileName: string,
		isActive: boolean,
	): Promise<void> => {
		const device = await getDevice(uuidOrId, {
			$select: ['id', 'uuid'],
			$expand: {
				device_profile_override: {
					$select: ['id', 'on__application', 'is_active'],
					$filter: { overrides__profile_name: profileName },
				},
				should_be_operated_by__release: {
					$select: 'id',
					$expand: { belongs_to__application: { $select: ['id', 'slug'] } },
				},
			},
		});
		const hostApp =
			device.should_be_operated_by__release[0]?.belongs_to__application[0];
		if (hostApp == null) {
			throw new errors.BalenaError(
				`Device ${device.uuid} is not operated by any OS release`,
			);
		}
		const catalogEntry = await pine.get({
			resource: 'application_profile_catalog',
			id: { application: hostApp.id, catalogs__profile_name: profileName },
			options: { $select: 'id' },
		});
		if (catalogEntry == null) {
			throw new errors.BalenaError(
				`Profile '${profileName}' is not provided by ${hostApp.slug}`,
			);
		}
		const override = device.device_profile_override.find(
			(o) => o.on__application.__id === hostApp.id,
		);
		if (override != null) {
			if (override.is_active !== isActive) {
				await pine.patch({
					resource: 'device_profile_override',
					id: override.id,
					body: { is_active: isActive },
				});
			}
			return;
		}
		await pine.upsert({
			resource: 'device_profile_override',
			id: {
				device: device.id,
				overrides__profile_name: profileName,
				on__application: hostApp.id,
			},
			body: { is_active: isActive },
		});
	};

	const exports = {
		/**
		 * @summary Get the profile overrides of a device
		 * @name getAllByDevice
		 * @public
		 * @function
		 * @memberof balena.models.device.profile
		 *
		 * @param {String|Number} uuidOrId - device uuid (string) or id (number)
		 * @param {Object} [options={}] - extra pine options to use
		 * @fulfil {Object[]} - device profile overrides
		 * @returns {Promise}
		 *
		 * @example
		 * balena.models.device.profile.getAllByDevice('7cf02a6').then(function(overrides) {
		 * 	console.log(overrides);
		 * });
		 *
		 * @example
		 * balena.models.device.profile.getAllByDevice(123).then(function(overrides) {
		 * 	console.log(overrides);
		 * });
		 */
		async getAllByDevice<
			T extends ODataOptionsWithoutCount<DeviceProfileOverride['Read']>,
		>(
			uuidOrId: string | number,
			options?: T,
		): Promise<OptionsToResponse<DeviceProfileOverride['Read'], T, undefined>> {
			const { id } = await getDevice(uuidOrId, { $select: 'id' });
			return (await pine.get({
				resource: 'device_profile_override',
				options: mergePineOptions(
					{
						$filter: { device: id },
						$orderby: { overrides__profile_name: 'asc' },
					},
					options,
				),
			})) as OptionsToResponse<DeviceProfileOverride['Read'], T, undefined>;
		},

		/**
		 * @summary Force enable a profile for a device
		 * @name activate
		 * @public
		 * @function
		 * @memberof balena.models.device.profile
		 *
		 * @description
		 * This method creates or updates the override of the profile on the OS
		 * application the device is operated by, regardless of the application setting.
		 *
		 * @param {String|Number} uuidOrId - device uuid (string) or id (number)
		 * @param {String} profileName - profile name
		 * @returns {Promise}
		 *
		 * @example
		 * balena.models.device.profile.activate('7cf02a6', 'myprofile');
		 */
		activate: (uuidOrId: string | number, profileName: string) =>
			setOverride(uuidOrId, profileName, true),

		/**
		 * @summary Force disable a profile for a device
		 * @name deactivate
		 * @public
		 * @function
		 * @memberof balena.models.device.profile
		 *
		 * @description
		 * This method creates or updates the override of the profile on the OS
		 * application the device is operated by, regardless of the application setting.
		 *
		 * @param {String|Number} uuidOrId - device uuid (string) or id (number)
		 * @param {String} profileName - profile name
		 * @returns {Promise}
		 *
		 * @example
		 * balena.models.device.profile.deactivate('7cf02a6', 'myprofile');
		 */
		deactivate: (uuidOrId: string | number, profileName: string) =>
			setOverride(uuidOrId, profileName, false),

		/**
		 * @summary Remove the override of a profile from a device
		 * @name removeOverride
		 * @public
		 * @function
		 * @memberof balena.models.device.profile
		 *
		 * @description
		 * This method removes the override of the profile on the OS application the
		 * device is operated by, so that the device follows the application setting.
		 *
		 * @param {String|Number} uuidOrId - device uuid (string) or id (number)
		 * @param {String} profileName - profile name
		 * @returns {Promise}
		 *
		 * @example
		 * balena.models.device.profile.removeOverride('7cf02a6', 'myprofile');
		 */
		async removeOverride(
			uuidOrId: string | number,
			profileName: string,
		): Promise<void> {
			const device = await getDevice(uuidOrId, {
				$select: 'id',
				$expand: {
					should_be_operated_by__release: {
						$select: 'id',
						$expand: { belongs_to__application: { $select: 'id' } },
					},
				},
			});
			const hostApp =
				device.should_be_operated_by__release[0]?.belongs_to__application[0];
			if (hostApp == null) {
				return;
			}
			await pine.delete({
				resource: 'device_profile_override',
				id: {
					device: device.id,
					overrides__profile_name: profileName,
					on__application: hostApp.id,
				},
			});
		},
	};

	return exports;
};

export default getDeviceProfileModel;
