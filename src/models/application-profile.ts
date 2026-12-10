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
	Application,
	ApplicationProfile,
	ApplicationProfileCatalog,
	InjectedDependenciesParam,
} from '..';
import { isId, isUniqueKeyViolationResponse, mergePineOptions } from '../util';
import type {
	ODataOptionsWithoutCount,
	OptionsToResponse,
} from 'pinejs-client-core';

const getApplicationProfileModel = function (
	deps: InjectedDependenciesParam,
	getApplication: <T extends ODataOptionsWithoutCount<Application['Read']>>(
		slugOrUuidOrId: string | number,
		options?: T,
	) => Promise<OptionsToResponse<Application['Read'], T, undefined>[number]>,
) {
	const { pine } = deps;

	const getId = async (slugOrUuidOrId: string | number) =>
		isId(slugOrUuidOrId)
			? slugOrUuidOrId
			: (await getApplication(slugOrUuidOrId, { $select: 'id' })).id;

	const exports = {
		/**
		 * @summary Get the profile activations of an application
		 * @name getAllByApplication
		 * @public
		 * @function
		 * @memberof balena.models.application.profile
		 *
		 * @description
		 * This method returns the profiles activated for an application, one entry
		 * per OS application (`on__application`) they are activated on.
		 *
		 * @param {String|Number} slugOrUuidOrId - application slug (string), uuid (string) or id (number)
		 * @param {Object} [options={}] - extra pine options to use
		 * @fulfil {Object[]} - application profiles
		 * @returns {Promise}
		 *
		 * @example
		 * balena.models.application.profile.getAllByApplication('myorganization/myapp').then(function(profiles) {
		 * 	console.log(profiles);
		 * });
		 *
		 * @example
		 * balena.models.application.profile.getAllByApplication(123).then(function(profiles) {
		 * 	console.log(profiles);
		 * });
		 */
		async getAllByApplication<
			T extends ODataOptionsWithoutCount<ApplicationProfile['Read']>,
		>(
			slugOrUuidOrId: string | number,
			options?: T,
		): Promise<OptionsToResponse<ApplicationProfile['Read'], T, undefined>> {
			const { id } = await getApplication(slugOrUuidOrId, { $select: 'id' });
			return (await pine.get({
				resource: 'application_profile',
				options: mergePineOptions(
					{
						$filter: { application: id },
						$orderby: { activates__profile_name: 'asc' },
					},
					options,
				),
			})) as OptionsToResponse<ApplicationProfile['Read'], T, undefined>;
		},

		/**
		 * @summary Activate a profile for an application
		 * @name activate
		 * @public
		 * @function
		 * @memberof balena.models.application.profile
		 *
		 * @description
		 * This method activates the profile, as provided by the given OS application,
		 * for the devices of the application operated by it. Devices overriding the
		 * profile are not affected.
		 *
		 * @param {String|Number} slugOrUuidOrId - application slug (string), uuid (string) or id (number)
		 * @param {String} profileName - profile name
		 * @param {String|Number} hostAppSlugOrUuidOrId - OS application slug (string), uuid (string) or id (number)
		 * @returns {Promise}
		 *
		 * @example
		 * balena.models.application.profile.activate('myorganization/myapp', 'myprofile', 'balena_os/raspberrypi5');
		 */
		async activate(
			slugOrUuidOrId: string | number,
			profileName: string,
			hostAppSlugOrUuidOrId: string | number,
		): Promise<void> {
			const [applicationId, hostApp] = await Promise.all([
				getId(slugOrUuidOrId),
				getApplication(hostAppSlugOrUuidOrId, { $select: ['id', 'slug'] }),
			]);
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
			try {
				await pine.getOrCreate({
					resource: 'application_profile',
					id: {
						application: applicationId,
						activates__profile_name: profileName,
						on__application: hostApp.id,
					},
					options: {
						$select: 'id',
					},
					body: {},
				});
			} catch (err) {
				if (isUniqueKeyViolationResponse(err)) {
					return;
				}
				throw err;
			}
		},

		/**
		 * @summary Deactivate a profile for an application
		 * @name deactivate
		 * @public
		 * @function
		 * @memberof balena.models.application.profile
		 *
		 * @description
		 * This method deactivates the profile, as provided by the given OS application,
		 * for the devices of the application operated by it.
		 *
		 * @param {String|Number} slugOrUuidOrId - application slug (string), uuid (string) or id (number)
		 * @param {String} profileName - profile name
		 * @param {String|Number} hostAppSlugOrUuidOrId - OS application slug (string), uuid (string) or id (number)
		 * @returns {Promise}
		 *
		 * @example
		 * balena.models.application.profile.deactivate('myorganization/myapp', 'myprofile', 'balena_os/raspberrypi5');
		 */
		async deactivate(
			slugOrUuidOrId: string | number,
			profileName: string,
			hostAppSlugOrUuidOrId: string | number,
		): Promise<void> {
			const [applicationId, hostAppId] = await Promise.all([
				getId(slugOrUuidOrId),
				getId(hostAppSlugOrUuidOrId),
			]);
			await pine.delete({
				resource: 'application_profile',
				id: {
					application: applicationId,
					activates__profile_name: profileName,
					on__application: hostAppId,
				},
			});
		},

		/**
		 * @summary Get the profile catalog of an application
		 * @name getCatalog
		 * @public
		 * @function
		 * @memberof balena.models.application.profile
		 *
		 * @description
		 * This method returns the profiles provided by the releases of an application,
		 * eg an OS application like `balena_os/raspberrypi5`.
		 * The earliest successful release providing each profile can be retrieved by
		 * explicitly selecting or expanding `available_since__release`.
		 *
		 * @param {String|Number} slugOrUuidOrId - application slug (string), uuid (string) or id (number)
		 * @param {Object} [options={}] - extra pine options to use
		 * @fulfil {Object[]} - application profile catalog entries
		 * @returns {Promise}
		 *
		 * @example
		 * balena.models.application.profile.getCatalog('balena_os/raspberrypi5').then(function(entries) {
		 * 	console.log(entries);
		 * });
		 *
		 * @example
		 * balena.models.application.profile.getCatalog('balena_os/raspberrypi5', {
		 * 	$select: ['catalogs__profile_name', 'description'],
		 * 	$expand: { available_since__release: { $select: 'raw_version' } },
		 * }).then(function(entries) {
		 * 	console.log(entries);
		 * });
		 */
		async getCatalog<
			T extends ODataOptionsWithoutCount<ApplicationProfileCatalog['Read']>,
		>(
			slugOrUuidOrId: string | number,
			options?: T,
		): Promise<
			OptionsToResponse<ApplicationProfileCatalog['Read'], T, undefined>
		> {
			const { id } = await getApplication(slugOrUuidOrId, { $select: 'id' });
			return (await pine.get({
				resource: 'application_profile_catalog',
				options: mergePineOptions(
					{
						$filter: { application: id },
						$orderby: { catalogs__profile_name: 'asc' },
					},
					options,
				),
			})) as OptionsToResponse<ApplicationProfileCatalog['Read'], T, undefined>;
		},

		/**
		 * @summary Set the description of a profile in the catalog of an application
		 * @name setCatalogDescription
		 * @public
		 * @function
		 * @memberof balena.models.application.profile
		 *
		 * @param {String|Number} slugOrUuidOrId - application slug (string), uuid (string) or id (number)
		 * @param {String} profileName - profile name
		 * @param {String|null} description - profile description
		 * @returns {Promise}
		 *
		 * @example
		 * balena.models.application.profile.setCatalogDescription('myorganization/myosapp', 'myprofile', 'My profile');
		 */
		async setCatalogDescription(
			slugOrUuidOrId: string | number,
			profileName: string,
			description: string | null,
		): Promise<void> {
			const applicationId = await getId(slugOrUuidOrId);
			await pine.patch({
				resource: 'application_profile_catalog',
				id: {
					application: applicationId,
					catalogs__profile_name: profileName,
				},
				body: { description },
			});
		},
	};

	return exports;
};

export default getApplicationProfileModel;
