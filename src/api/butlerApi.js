export const askButler =
  async (message) => {

    const response =
      await fetch("/api/butler", {

        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          message,
        }),

      });

    return response.json();

  };