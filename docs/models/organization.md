# organization
<code>balena.models.organization</code> : <code>object</code>

**Kind**: static namespace  

* * *

## create
<code>balena.models.organization.create(options)</code> ⇒ <code>Promise</code>

This method creates a new organization with the current user as an administrator.
When the backend has service_agreements defined, providing the accepted_current__service_agreement property
is required, and organization creation requires using a user session token.

**Kind**: static method of [<code>organization</code>](#balena.models.organization)  
**Summary**: Creates a new organization  
**Access**: public  
**Fulfil**: <code>String</code> - Organization  
<table>
  <thead>
    <tr>
      <th>Param</th><th>Type</th><th>Description</th>
    </tr>
  </thead>
  <tbody>
<tr>
    <td>options</td><td><code>Object</code></td><td><p>Organization parameters to use.</p>
</td>
    </tr><tr>
    <td>options.name</td><td><code>String</code></td><td><p>Required: the name of the organization that will be created.</p>
</td>
    </tr><tr>
    <td>[options.handle]</td><td><code>String</code></td><td><p>The handle of the organization that will be created.</p>
</td>
    </tr><tr>
    <td>[options.accepted_current__service_agreement]</td><td><code>String</code></td><td><p>The id of the current service_agreement. Required when a service_agreement exists on the backend.</p>
</td>
    </tr>  </tbody>
</table>

**Example**  
```js
balena.models.organization.create({ name:'MyOrganization' }).then(function(organization) {
	console.log(organization);
});
```
**Example**  
```js
balena.models.organization.create({
  name:'MyOrganization',
  logo_image: new File(
    imageContent,
    'img.jpeg'
  );
})
.then(function(organization) {
  console.log(organization);
});
```

* * *

## get
<code>balena.models.organization.get(handleOrId, [options])</code> ⇒ <code>Promise</code>

**Kind**: static method of [<code>organization</code>](#balena.models.organization)  
**Summary**: Get a single organization  
**Access**: public  
**Fulfil**: <code>Object</code> - organization  
<table>
  <thead>
    <tr>
      <th>Param</th><th>Type</th><th>Default</th><th>Description</th>
    </tr>
  </thead>
  <tbody>
<tr>
    <td>handleOrId</td><td><code>String</code> | <code>Number</code></td><td></td><td><p>organization handle (string) or id (number).</p>
</td>
    </tr><tr>
    <td>[options]</td><td><code>Object</code></td><td><code>{}</code></td><td><p>extra pine options to use</p>
</td>
    </tr>  </tbody>
</table>

**Example**  
```js
balena.models.organization.get('myorganization').then(function(organization) {
	console.log(organization);
});
```
**Example**  
```js
balena.models.organization.get(123).then(function(organization) {
	console.log(organization);
});
```

* * *

## getAll
<code>balena.models.organization.getAll([options])</code> ⇒ <code>Promise</code>

**Kind**: static method of [<code>organization</code>](#balena.models.organization)  
**Summary**: Get all Organizations  
**Access**: public  
**Fulfil**: <code>Object[]</code> - organizations  
<table>
  <thead>
    <tr>
      <th>Param</th><th>Type</th><th>Default</th><th>Description</th>
    </tr>
  </thead>
  <tbody>
<tr>
    <td>[options]</td><td><code>Object</code></td><td><code>{}</code></td><td><p>extra pine options to use</p>
</td>
    </tr>  </tbody>
</table>

**Example**  
```js
balena.models.organization.getAll().then(function(organizations) {
	console.log(organizations);
});
```

* * *

## remove
<code>balena.models.organization.remove(handleOrId)</code> ⇒ <code>Promise</code>

**Kind**: static method of [<code>organization</code>](#balena.models.organization)  
**Summary**: Remove an Organization  
**Access**: public  
<table>
  <thead>
    <tr>
      <th>Param</th><th>Type</th><th>Description</th>
    </tr>
  </thead>
  <tbody>
<tr>
    <td>handleOrId</td><td><code>String</code> | <code>Number</code></td><td><p>organization handle (string) or id (number).</p>
</td>
    </tr>  </tbody>
</table>

**Example**  
```js
balena.models.organization.remove(123);
```

* * *

## invite
<code>balena.models.organization.invite</code> : <code>object</code>

**Kind**: static namespace of [<code>organization</code>](#balena.models.organization)  

* * *

### accept
<code>balena.models.organization.invite.accept(invitationToken)</code> ⇒ <code>Promise</code>

This method adds the calling user to the organization.

**Kind**: static method of [<code>invite</code>](#balena.models.organization.invite)  
**Summary**: Accepts an invite  
**Access**: public  
<table>
  <thead>
    <tr>
      <th>Param</th><th>Type</th><th>Description</th>
    </tr>
  </thead>
  <tbody>
<tr>
    <td>invitationToken</td><td><code>String</code></td><td><p>invite token</p>
</td>
    </tr>  </tbody>
</table>

**Example**  
```js
balena.models.organization.invite.accept("qwerty-invitation-token");
```

* * *

### create
<code>balena.models.organization.invite.create(handleOrId, options, [message])</code> ⇒ <code>Promise</code>

This method invites a user by their email to an organization.

**Kind**: static method of [<code>invite</code>](#balena.models.organization.invite)  
**Summary**: Creates a new invite for an organization  
**Access**: public  
**Fulfil**: <code>String</code> - organization invite  
<table>
  <thead>
    <tr>
      <th>Param</th><th>Type</th><th>Default</th><th>Description</th>
    </tr>
  </thead>
  <tbody>
<tr>
    <td>handleOrId</td><td><code>String</code> | <code>Number</code></td><td></td><td><p>organization handle (string), or id (number)</p>
</td>
    </tr><tr>
    <td>options</td><td><code>Object</code></td><td></td><td><p>invite creation parameters</p>
</td>
    </tr><tr>
    <td>options.invitee</td><td><code>String</code></td><td></td><td><p>the email of the invitee</p>
</td>
    </tr><tr>
    <td>[options.roleName]</td><td><code>String</code></td><td><code>&quot;developer&quot;</code></td><td><p>the role name to be granted to the invitee</p>
</td>
    </tr><tr>
    <td>[message]</td><td><code>String</code></td><td><code></code></td><td><p>the message to send along with the invite</p>
</td>
    </tr>  </tbody>
</table>

**Example**  
```js
balena.models.organization.invite.create('MyOrg', { invitee: "invitee@example.org", roleName: "developer", message: "join my org" }).then(function(invite) {
	console.log(invite);
});
```

* * *

### getAll
<code>balena.models.organization.invite.getAll([options])</code> ⇒ <code>Promise</code>

This method returns all invites.

**Kind**: static method of [<code>invite</code>](#balena.models.organization.invite)  
**Summary**: Get all invites  
**Access**: public  
**Fulfil**: <code>Object[]</code> - invites  
<table>
  <thead>
    <tr>
      <th>Param</th><th>Type</th><th>Default</th><th>Description</th>
    </tr>
  </thead>
  <tbody>
<tr>
    <td>[options]</td><td><code>Object</code></td><td><code>{}</code></td><td><p>extra pine options to use</p>
</td>
    </tr>  </tbody>
</table>

**Example**  
```js
balena.models.organization.invite.getAll().then(function(invites) {
	console.log(invites);
});
```

* * *

### getAllByOrganization
<code>balena.models.organization.invite.getAllByOrganization(handleOrId, [options])</code> ⇒ <code>Promise</code>

This method returns all invites for a specific organization.

**Kind**: static method of [<code>invite</code>](#balena.models.organization.invite)  
**Summary**: Get all invites by organization  
**Access**: public  
**Fulfil**: <code>Object[]</code> - invites  
<table>
  <thead>
    <tr>
      <th>Param</th><th>Type</th><th>Default</th><th>Description</th>
    </tr>
  </thead>
  <tbody>
<tr>
    <td>handleOrId</td><td><code>String</code> | <code>Number</code></td><td></td><td><p>organization handle (string), or id (number)</p>
</td>
    </tr><tr>
    <td>[options]</td><td><code>Object</code></td><td><code>{}</code></td><td><p>extra pine options to use</p>
</td>
    </tr>  </tbody>
</table>

**Example**  
```js
balena.models.organization.invite.getAllByOrganization('MyOrg').then(function(invites) {
	console.log(invites);
});
```
**Example**  
```js
balena.models.organization.invite.getAllByOrganization(123).then(function(invites) {
	console.log(invites);
});
```

* * *

### revoke
<code>balena.models.organization.invite.revoke(id)</code> ⇒ <code>Promise</code>

**Kind**: static method of [<code>invite</code>](#balena.models.organization.invite)  
**Summary**: Revoke an invite  
**Access**: public  
<table>
  <thead>
    <tr>
      <th>Param</th><th>Type</th><th>Description</th>
    </tr>
  </thead>
  <tbody>
<tr>
    <td>id</td><td><code>Number</code></td><td><p>organization invite id</p>
</td>
    </tr>  </tbody>
</table>

**Example**  
```js
balena.models.organization.invite.revoke(123);
```

* * *

## membership
<code>balena.models.organization.membership</code> : <code>object</code>

**Kind**: static namespace of [<code>organization</code>](#balena.models.organization)  

* * *

### changeRole
<code>balena.models.organization.membership.changeRole(idOrUniqueKey, roleName)</code> ⇒ <code>Promise</code>

This method changes the role of an organization member.

**Kind**: static method of [<code>membership</code>](#balena.models.organization.membership)  
**Summary**: Changes the role of an organization member  
**Access**: public  
<table>
  <thead>
    <tr>
      <th>Param</th><th>Type</th><th>Description</th>
    </tr>
  </thead>
  <tbody>
<tr>
    <td>idOrUniqueKey</td><td><code>Number</code> | <code>Object</code></td><td><p>the id or an object with the unique <code>user</code> &amp; <code>is_member_of__organization</code> numeric pair of the membership that will be changed</p>
</td>
    </tr><tr>
    <td>roleName</td><td><code>String</code></td><td><p>the role name to be granted to the membership</p>
</td>
    </tr>  </tbody>
</table>

**Example**  
```js
balena.models.organization.membership.changeRole(123, "member").then(function() {
	console.log('OK');
});
```
**Example**  
```js
balena.models.organization.membership.changeRole({
	user: 123,
	is_member_of__organization: 125,
}, "member").then(function() {
	console.log('OK');
});
```

* * *

### get
<code>balena.models.organization.membership.get(membershipId, [options])</code> ⇒ <code>Promise</code>

This method returns a single organization membership.

**Kind**: static method of [<code>membership</code>](#balena.models.organization.membership)  
**Summary**: Get a single organization membership  
**Access**: public  
**Fulfil**: <code>Object</code> - organization membership  
<table>
  <thead>
    <tr>
      <th>Param</th><th>Type</th><th>Default</th><th>Description</th>
    </tr>
  </thead>
  <tbody>
<tr>
    <td>membershipId</td><td><code>number</code> | <code>Object</code></td><td></td><td><p>the id or an object with the unique <code>user</code> &amp; <code>is_member_of__organization</code> numeric pair of the membership</p>
</td>
    </tr><tr>
    <td>[options]</td><td><code>Object</code></td><td><code>{}</code></td><td><p>extra pine options to use</p>
</td>
    </tr>  </tbody>
</table>

**Example**  
```js
balena.models.organization.membership.get(5).then(function(memberships) {
	console.log(memberships);
});
```

* * *

### getAllByOrganization
<code>balena.models.organization.membership.getAllByOrganization(handleOrId, [options])</code> ⇒ <code>Promise</code>

This method returns all organization memberships for a specific organization.

**Kind**: static method of [<code>membership</code>](#balena.models.organization.membership)  
**Summary**: Get all memberships by organization  
**Access**: public  
**Fulfil**: <code>Object[]</code> - organization memberships  
<table>
  <thead>
    <tr>
      <th>Param</th><th>Type</th><th>Default</th><th>Description</th>
    </tr>
  </thead>
  <tbody>
<tr>
    <td>handleOrId</td><td><code>String</code> | <code>Number</code></td><td></td><td><p>organization handle (string) or id (number).</p>
</td>
    </tr><tr>
    <td>[options]</td><td><code>Object</code></td><td><code>{}</code></td><td><p>extra pine options to use</p>
</td>
    </tr>  </tbody>
</table>

**Example**  
```js
balena.models.organization.membership.getAllByOrganization('MyOrg').then(function(memberships) {
	console.log(memberships);
});
```
**Example**  
```js
balena.models.organization.membership.getAllByOrganization(123).then(function(memberships) {
	console.log(memberships);
});
```

* * *

### getAllByUser
<code>balena.models.organization.membership.getAllByUser(usernameOrId, [options])</code> ⇒ <code>Promise</code>

This method returns all organization memberships for a specific user.

**Kind**: static method of [<code>membership</code>](#balena.models.organization.membership)  
**Summary**: Get all memberships by user  
**Access**: public  
**Fulfil**: <code>Object[]</code> - organization memberships  
<table>
  <thead>
    <tr>
      <th>Param</th><th>Type</th><th>Default</th><th>Description</th>
    </tr>
  </thead>
  <tbody>
<tr>
    <td>usernameOrId</td><td><code>String</code> | <code>Number</code></td><td></td><td><p>the user&#39;s username (string) or id (number)</p>
</td>
    </tr><tr>
    <td>[options]</td><td><code>Object</code></td><td><code>{}</code></td><td><p>extra pine options to use</p>
</td>
    </tr>  </tbody>
</table>

**Example**  
```js
balena.models.organization.membership.getAllByUser('balena_os').then(function(memberships) {
	console.log(memberships);
});
```
**Example**  
```js
balena.models.organization.membership.getAllByUser(123).then(function(memberships) {
	console.log(memberships);
});
```

* * *

### remove
<code>balena.models.organization.membership.remove(id)</code> ⇒ <code>Promise</code>

**Kind**: static method of [<code>membership</code>](#balena.models.organization.membership)  
**Summary**: Remove a membership  
**Access**: public  
<table>
  <thead>
    <tr>
      <th>Param</th><th>Type</th><th>Description</th>
    </tr>
  </thead>
  <tbody>
<tr>
    <td>id</td><td><code>Number</code></td><td><p>organization membership id</p>
</td>
    </tr>  </tbody>
</table>

**Example**  
```js
balena.models.organization.membership.remove(123);
```
**Example**  
```js
balena.models.organization.membership.remove({
	user: 123,
	is_member_of__application: 125,
});
```

* * *

