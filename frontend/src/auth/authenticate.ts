import axios, { AxiosResponse } from "axios";
// import { NODE_API } from "../constants/endpoints.ts";
import { LoginResponseUser } from "../Types/loginResponse.types.ts";
// import { setToken, setUser } from "../reducers/userReducer/UserActions.ts";

export const authenticate = async (
  authenticationMethod: string,
  data: string,
  authUrl: string
): Promise<string | undefined> => {
  try {
    const response: AxiosResponse = await axios.post(
      authUrl,
      data,
      { headers: { "Content-Type": "application/json" } },
    );
    console.log(authenticationMethod);
    if (response.status !== 200) {
      return undefined;
    }
    const user: LoginResponseUser = response.data.user;
    const userToken = response.data.token;

    if (user.userType !== "Staff" && user.userType !== "Admin") {
      window.location.href = "https://b2b.gabrielny.com/";
    }

    // setUser({ ...user, email: user.userEmail });
    // setToken(userToken);

    localStorage.setItem("token", userToken);
    axios.defaults.headers.common["Authorization"] = `Bearer ${userToken}`;
    axios.defaults.headers.common["Content-Type"] = "application/json";
    return userToken;
  } catch {
    localStorage.removeItem("token");
    return undefined;
  }
};