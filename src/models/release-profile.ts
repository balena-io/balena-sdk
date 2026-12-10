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

import type { ImageProfile, InjectedDependenciesParam, Release } from '..';
import { mergePineOptions } from '../util';
import type { ReleaseRawVersionApplicationPair } from './release';
import type {
	ODataOptionsWithoutCount,
	OptionsToResponse,
} from 'pinejs-client-core';

const getReleaseProfileModel = function (
	deps: InjectedDependenciesParam,
	getRelease: <T extends ODataOptionsWithoutCount<Release['Read']>>(
		commitOrIdOrRawVersion: string | number | ReleaseRawVersionApplicationPair,
		options?: T,
	) => Promise<OptionsToResponse<Release['Read'], T, undefined>[number]>,
) {
	const { pine } = deps;

	const exports = {
		/**
		 * @summary Get the image profiles of a release
		 * @name getAllByRelease
		 * @public
		 * @function
		 * @memberof balena.models.release.profile
		 *
		 * @description
		 * This method returns the profiles the images (services) of a release are
		 * tagged with, one entry per image and profile.
		 *
		 * @param {String|Number|Object} commitOrIdOrRawVersion - release commit (string) or id (number) or an object with the unique `application` (number or string) & `rawVersion` (string) pair of the release
		 * @param {Object} [options={}] - extra pine options to use
		 * @fulfil {Object[]} - image profiles
		 * @returns {Promise}
		 *
		 * @example
		 * balena.models.release.profile.getAllByRelease(123).then(function(profiles) {
		 * 	console.log(profiles);
		 * });
		 *
		 * @example
		 * balena.models.release.profile.getAllByRelease('7cf02a69e4d34c9da573914963cf54fd').then(function(profiles) {
		 * 	console.log(profiles);
		 * });
		 *
		 * @example
		 * balena.models.release.profile.getAllByRelease({application: 456, rawVersion: '0.0.0'}).then(function(profiles) {
		 * 	console.log(profiles);
		 * });
		 */
		async getAllByRelease<
			T extends ODataOptionsWithoutCount<ImageProfile['Read']>,
		>(
			commitOrIdOrRawVersion:
				string | number | ReleaseRawVersionApplicationPair,
			options?: T,
		): Promise<OptionsToResponse<ImageProfile['Read'], T, undefined>> {
			const { id } = await getRelease(commitOrIdOrRawVersion, {
				$select: 'id',
			});
			return (await pine.get({
				resource: 'image_profile',
				options: mergePineOptions(
					{
						$filter: {
							release_image: {
								$any: {
									$alias: 'ri',
									$expr: { ri: { is_part_of__release: id } },
								},
							},
						},
						$orderby: { profile_name: 'asc' },
					},
					options,
				),
			})) as OptionsToResponse<ImageProfile['Read'], T, undefined>;
		},
	};

	return exports;
};

export default getReleaseProfileModel;
