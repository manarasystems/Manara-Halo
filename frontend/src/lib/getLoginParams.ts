export const getLoginParams = (
  userToken: string | undefined,
  email: string | undefined,
  password: string | undefined,
  siteOrigin: string,
): { authenticationMethod: string; data: string } => {
  let data = "";

  const authenticationMethod = siteOrigin === "CA" ? "auth-ca" : "auth";
  if (email && password) {
    data = JSON.stringify({
      grantType: "password",
      username: email,
      password: password,
      B2B: "true",
    });
  } else if (userToken && userToken !== "null") {
    data = JSON.stringify({
      grantType: "token",
      token: userToken,
      B2B: "true",
    });
  }
  return {
    authenticationMethod,
    data,
  };
};
