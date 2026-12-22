import { useStoreState, useStoreActions } from "easy-peasy";
import { FaTimes } from "react-icons/fa";
import configData from "../config.json";
import { useMySchedule } from "../useMySchedule";

const HelpText = () => {
  const mySchedule = useMySchedule();
  const helpTextDismissed = useStoreState((state) => state.helpTextDismissed);
  const setHelpTextDismissed = useStoreActions(
    (actions) => actions.setHelpTextDismissed
  );
  const dismiss = (item) => {
    setHelpTextDismissed({ ...helpTextDismissed, [item]: true });
  };
  const selector = mySchedule.length > 0 ? "SHARING" : "WELCOME";
  if (selector in helpTextDismissed && helpTextDismissed[selector]) {
    return <></>;
  }
  if (!configData.HELP_TEXT) {
    return <></>;
  }
  const text = configData.HELP_TEXT[selector];
  return (
    <div className="help-text">
      <button
        onClick={() => dismiss(selector)}
        aria-label={configData.HELP_TEXT.CLOSE_ARIA_LABEL}
      >
        <FaTimes aria-hidden="true" />
      </button>
      {text}
    </div>
  );
};

export default HelpText;
