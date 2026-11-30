import { createAuthClient } from "better-auth/react";
<<<<<<< HEAD
import { adminClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
	plugins: [adminClient()],
});
=======

export const authClient = createAuthClient();
>>>>>>> origin/23-nov

export const { signOut } = authClient;
