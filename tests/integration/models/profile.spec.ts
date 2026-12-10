import { expect } from 'chai';
import parallel from 'mocha.parallel';
import { expectError, timeSuite } from '../../util';
import {
	balena,
	givenLoggedInUser,
	givenMulticontainerApplicationWithADevice,
} from '../setup';

describe('Profile Models', function () {
	timeSuite(before);
	givenLoggedInUser(before);
	givenMulticontainerApplicationWithADevice(before);

	let ctx: Mocha.Context;
	before(async function () {
		ctx = this;
		const releaseImages = await balena.pine.get({
			resource: 'release_image',
			options: {
				$select: ['id', 'image', 'is_part_of__release'],
				$filter: {
					is_part_of__release: {
						$in: [this.oldRelease.id, this.currentRelease.id],
					},
				},
			},
		});
		const getReleaseImageId = (imageId: number) =>
			releaseImages.find((ri) => ri.image.__id === imageId)!.id;
		const imageProfiles: Array<[number, string]> = [
			[getReleaseImageId(this.oldWebImage.id), 'alpha'],
			[getReleaseImageId(this.newWebImage.id), 'alpha'],
			[getReleaseImageId(this.newWebImage.id), 'beta'],
			[getReleaseImageId(this.newDbImage.id), 'beta'],
		];
		for (const [releaseImageId, profileName] of imageProfiles) {
			await balena.pine.post({
				resource: 'image_profile',
				body: { release_image: releaseImageId, profile_name: profileName },
			});
		}
	});

	describe('balena.models.release.profile', function () {
		parallel('balena.models.release.profile.getAllByRelease()', function () {
			it('should get the image profiles of the old release', async function () {
				const profiles = await balena.models.release.profile.getAllByRelease(
					ctx.oldRelease.id,
					{ $select: 'profile_name' },
				);
				expect(profiles).to.deep.equal([{ profile_name: 'alpha' }]);
			});

			it('should get the image profiles of the current release by commit', async function () {
				const profiles = await balena.models.release.profile.getAllByRelease(
					ctx.currentRelease.commit,
					{
						$select: 'profile_name',
						$expand: {
							release_image: {
								$select: 'image',
								$expand: {
									image: {
										$select: 'is_a_build_of__service',
										$expand: {
											is_a_build_of__service: { $select: 'service_name' },
										},
									},
								},
							},
						},
					},
				);
				expect(
					profiles
						.map(
							(p) =>
								`${p.profile_name}:${p.release_image[0].image[0].is_a_build_of__service[0].service_name}`,
						)
						.sort(),
				).to.deep.equal(['alpha:web', 'beta:db', 'beta:web']);
			});

			it('should be rejected if the release does not exist', async function () {
				await expectError(async () => {
					await balena.models.release.profile.getAllByRelease(999999);
				}, 'Release not found: 999999');
			});
		});
	});

	describe('balena.models.application.profile', function () {
		describe('balena.models.application.profile.getCatalog()', function () {
			it('should get the profiles provided by the releases of the application', async function () {
				const catalog = await balena.models.application.profile.getCatalog(
					ctx.application.slug,
					{
						$select: ['catalogs__profile_name', 'description'],
						$expand: { available_since__release: { $select: 'raw_version' } },
					},
				);
				expect(catalog).to.deep.equal([
					{
						catalogs__profile_name: 'alpha',
						description: null,
						available_since__release: [{ raw_version: '0.0.0' }],
					},
					{
						catalogs__profile_name: 'beta',
						description: null,
						available_since__release: [{ raw_version: '1.0.0' }],
					},
				]);
			});

			it('should be rejected if the application does not exist', async function () {
				await expectError(async () => {
					await balena.models.application.profile.getCatalog(999999);
				}, 'Application not found: 999999');
			});
		});

		describe('balena.models.application.profile.setCatalogDescription()', function () {
			it('should set the description of a catalog entry', async function () {
				await balena.models.application.profile.setCatalogDescription(
					ctx.application.id,
					'beta',
					'The beta profile',
				);
				const catalog = await balena.models.application.profile.getCatalog(
					ctx.application.id,
					{
						$select: 'description',
						$filter: { catalogs__profile_name: 'beta' },
					},
				);
				expect(catalog).to.deep.equal([{ description: 'The beta profile' }]);
			});

			it('should clear the description of a catalog entry', async function () {
				await balena.models.application.profile.setCatalogDescription(
					ctx.application.slug,
					'beta',
					null,
				);
				const catalog = await balena.models.application.profile.getCatalog(
					ctx.application.id,
					{
						$select: 'description',
						$filter: { catalogs__profile_name: 'beta' },
					},
				);
				expect(catalog).to.deep.equal([{ description: null }]);
			});
		});

		parallel(
			'balena.models.application.profile.getAllByApplication()',
			function () {
				it('should get no activations for an application without any', async function () {
					const profiles =
						await balena.models.application.profile.getAllByApplication(
							ctx.application.slug,
						);
					expect(profiles).to.deep.equal([]);
				});

				it('should be rejected if the application does not exist', async function () {
					await expectError(async () => {
						await balena.models.application.profile.getAllByApplication(999999);
					}, 'Application not found: 999999');
				});
			},
		);

		parallel('balena.models.application.profile.activate()', function () {
			it('should be rejected if the profile is not provided by the OS application', async function () {
				await expectError(async () => {
					await balena.models.application.profile.activate(
						ctx.application.id,
						'gamma',
						ctx.application.slug,
					);
				}, `Profile 'gamma' is not provided by ${ctx.application.slug}`);
			});
		});
	});

	describe('balena.models.device.profile', function () {
		parallel('balena.models.device.profile.getAllByDevice()', function () {
			it('should get no overrides for a device without any', async function () {
				const overrides = await balena.models.device.profile.getAllByDevice(
					ctx.device.uuid,
				);
				expect(overrides).to.deep.equal([]);
			});

			it('should be rejected if the device does not exist', async function () {
				await expectError(async () => {
					await balena.models.device.profile.getAllByDevice(999999);
				}, 'Device not found: 999999');
			});
		});

		parallel('balena.models.device.profile.activate()', function () {
			it('should be rejected if the device is not operated by an OS release', async function () {
				await expectError(async () => {
					await balena.models.device.profile.activate(ctx.device.id, 'alpha');
				}, `Device ${ctx.device.uuid} is not operated by any OS release`);
			});
		});

		parallel('balena.models.device.profile.deactivate()', function () {
			it('should be rejected if the device is not operated by an OS release', async function () {
				await expectError(async () => {
					await balena.models.device.profile.deactivate(
						ctx.device.uuid,
						'alpha',
					);
				}, `Device ${ctx.device.uuid} is not operated by any OS release`);
			});
		});

		parallel('balena.models.device.profile.removeOverride()', function () {
			it('should be a noop if the device is not operated by an OS release', async function () {
				await balena.models.device.profile.removeOverride(
					ctx.device.uuid,
					'alpha',
				);
			});
		});
	});
});
