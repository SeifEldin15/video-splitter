if (typeof window !== "undefined" && typeof window.crypto !== "undefined") {
  if (typeof window.crypto.randomUUID !== "function") {
    window.crypto.randomUUID = function () {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
        /[xy]/g,
        function (c) {
          const r = (Math.random() * 16) | 0,
            v = c === "x" ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        }
      );
    };
  }
} else if (
  typeof global !== "undefined" &&
  typeof global.crypto !== "undefined"
) {
  if (typeof global.crypto.randomUUID !== "function") {
    global.crypto.randomUUID = function () {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
        /[xy]/g,
        function (c) {
          const r = (Math.random() * 16) | 0,
            v = c === "x" ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        }
      );
    };
  }
}
