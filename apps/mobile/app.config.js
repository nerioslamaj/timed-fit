const appJson = require('./app.json');

function getGraphqlUri(profile) {
  if (profile === 'production') {
    return process.env.MOBILE_PRODUCTION_GRAPHQL_URI ?? appJson.expo.extra.graphqlUri;
  }
  if (profile === 'staging') {
    return process.env.MOBILE_STAGING_GRAPHQL_URI ?? appJson.expo.extra.graphqlUri;
  }
  return process.env.EXPO_PUBLIC_GRAPHQL_URI ?? appJson.expo.extra.graphqlUri;
}

/** @param {import('expo/config').ConfigContext} param0 */
module.exports = ({ config }) => {
  const profile = process.env.EAS_BUILD_PROFILE;
  const graphqlUri = getGraphqlUri(profile);

  return {
    ...appJson.expo,
    ...config,
    extra: {
      ...appJson.expo.extra,
      ...config.extra,
      graphqlUri,
    },
  };
};
