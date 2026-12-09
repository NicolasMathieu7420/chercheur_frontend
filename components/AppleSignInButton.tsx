import React, { useEffect, useState } from "react";
import * as AppleAuthentication from "expo-apple-authentication";
import * as Crypto from "expo-crypto";
import { useDispatch } from "react-redux";
import { updateUser } from "../reducers/user";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";
export default function AppleSignInButton() {
  const dispatch = useDispatch();

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [isAvailable, setIsAvailable] = useState(false);

  useEffect(() => {
    AppleAuthentication.isAvailableAsync()
      .then(setIsAvailable)
      .catch(() => setIsAvailable(false));
  }, []);

  if (!isAvailable) {
    return null;
  }

  return (
    <AppleAuthentication.AppleAuthenticationButton
      buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
      buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
      cornerRadius={10}
      style={{ width: "100%", height: 50 }}
      onPress={async () => {
        try {
          const response = await fetch(
            `${process.env.EXPO_PUBLIC_API_URL}/users/apple/nonce`,
            {
              method: "POST",
            },
          );

          const data = await response.json();

          if (!response.ok || !data.result || !data.nonce) {
            throw new Error("Unable to retrieve Apple nonce");
          }

          const nonce = data.nonce;

          const hashedNonce = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            nonce,
          );
          const credential = await AppleAuthentication.signInAsync({
            nonce: hashedNonce,
            requestedScopes: [
              AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
              AppleAuthentication.AppleAuthenticationScope.EMAIL,
            ],
          });

          if (!credential.identityToken) {
            throw new Error("Missing Apple identity token");
          }

          const appleResponse = await fetch(
            `${process.env.EXPO_PUBLIC_API_URL}/users/apple`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                identityToken: credential.identityToken,
                nonce: nonce,
              }),
            },
          );

          const appleData = await appleResponse.json();

          if (!appleResponse.ok || !appleData.result) {
            throw new Error("Apple verification failed");
          }

          if (
            typeof appleData.username !== "string" ||
            typeof appleData.email !== "string" ||
            typeof appleData.token !== "string" ||
            !appleData.token ||
            typeof appleData.userID !== "string" ||
            !appleData.userID
          ) {
            throw new Error("Invalid Apple user data");
          }

          dispatch(
            updateUser({
              username: appleData.username,
              email: appleData.email,
              token: appleData.token,
              userID: appleData.userID,
            }),
          );

          console.log("Connexion Apple réussie");
          navigation.reset({
            index: 0,
            routes: [
              {
                name: "TabNavigator",
                params: {
                  screen: "Compte",
                },
              },
            ],
          });
        } catch (error) {
          console.log(
            "Erreur Apple :",
            error instanceof Error ? error.message : "Erreur inconnue",
          );
        }
      }}
    />
  );
}
