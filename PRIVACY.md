# Privacy Policy for Inspecto

Inspecto is a browser extension for inspecting page elements and CSS. This policy describes how the extension handles information when you use it.

## Information accessed and used

Inspecto requests access to webpages so its content script can run on supported pages. When you start inspection on a tab, it uses pointer position to identify the element under the pointer and reads information needed to display the overlay, including its tag, classes, dimensions, margin, padding, font, and selected computed CSS properties.

This information is processed locally in your browser and displayed in the inspected tab. Inspection state and the highlight preference are held in the page's extension context while it is available; Inspecto does not save inspected element details to persistent storage. The popup uses the active tab and scripting permissions to communicate with, and when necessary initialize, the inspector on that tab.

## Sharing and third parties

Inspecto does not transmit inspected page information or browsing activity to the developer or third parties. It does not include analytics or advertising services.

Inspecto's use of information received from Chrome APIs complies with the Chrome Web Store User Data Policy, including its Limited Use requirements.

## Retention and deletion

Inspected element details are held in memory while the inspector is active and are not retained by Inspecto as a persistent history. Stop inspection from the popup, reload or close the tab, or uninstall the extension to end its access in that context.

## Changes and contact

This policy may be updated if Inspecto's data practices change. The updated policy will be published in the project repository. For privacy questions, contact the developer through the [Inspecto repository](https://github.com/vscaperrotta/inspecto-chrome-extension).
