import React, { useEffect, useState } from "react";
import * as AppleAuthentication from "expo-apple-authentication";

export default function AppleSignInButton() {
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
          const credential = await AppleAuthentication.signInAsync({
            requestedScopes: [
              AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
              AppleAuthentication.AppleAuthenticationScope.EMAIL,
            ],
          });

          console.log("Identifiant Apple reçu :", !!credential.user);
          console.log("Jeton Apple reçu :", !!credential.identityToken);
          console.log("Adresse e-mail reçue :", !!credential.email);
        } catch (error) {
          console.log("Connexion Apple annulée ou échouée");
        }
      }}
    />
  );
}
