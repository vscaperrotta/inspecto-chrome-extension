import { useEffect, useRef, useState } from 'react';
import { nullSafe, computeContentSize } from '@utils/globalMethods';
import Border from './Border';
import Clutter from './Clutter';
import Font from './Font';
import Properties from './Properties';
import Tag from './Tag';
import Tooltip from './Tooltip';

function Inspector() {
  const [active, setActive] = useState(false);
  const [showBorder, setShowBorder] = useState(true);
  const inspectionState = useRef({ active: false, showBorder: true });

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [hoveredElement, setHoveredElement] = useState(null);
  const [computedStyles, setComputedStyles] = useState({});
  const [elementRect, setElementRect] = useState(null);

  useEffect(() => {
    function handleMessage(message, sender, sendResponse) {
      if (message.action === 'INSPECTO_GET_STATE') {
        sendResponse(inspectionState.current);
      } else if (message.action === 'INSPECTO_SET_STATE') {
        inspectionState.current = { ...inspectionState.current, ...message.value };
        setActive(inspectionState.current.active);
        setShowBorder(inspectionState.current.showBorder);
        sendResponse(inspectionState.current);
      }
    }

    chrome.runtime.onMessage.addListener(handleMessage);

    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage);
    };
  }, []);

  useEffect(() => {
    if (!active) {
      setHoveredElement(null);
      return;
    }

    let pointer = null;
    let animationFrame = null;

    function updateInspection() {
      animationFrame = null;
      if (!pointer) return;

      const target = document.elementFromPoint(pointer.x, pointer.y);
      setHoveredElement(target);

      if (target && target.nodeType === 1) {
        const styles = window.getComputedStyle(target);

        const dot = nullSafe(() => target.className, '') !== '' ? '.' : '';
        const classes = `${dot}${nullSafe(() => target.className, '').replaceAll(' ', '.')}`;

        const contentSizes = computeContentSize(styles);

        setComputedStyles({
          classes: classes || '',
          styles: {
            backgroundColor: styles.backgroundColor,
            color: styles.color,
            display: styles.display,
            fontFamily: styles.fontFamily,
            fontSize: styles.fontSize,
            position: styles.position,
            height: styles.height,
            width: styles.width,
          },
          clutter: {
            height: contentSizes.height,
            width: contentSizes.width,
            margin: contentSizes.margin,
            padding: contentSizes.padding,
          },
        });

        const rect = target.getBoundingClientRect();
        setElementRect({
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        });
      } else {
        setElementRect(null);
      }
    }

    function scheduleUpdate() {
      if (pointer && animationFrame === null) {
        animationFrame = requestAnimationFrame(updateInspection);
      }
    }

    function handleMouseMove(e) {
      pointer = { x: e.clientX, y: e.clientY };
      setMousePos(pointer);
      scheduleUpdate();
    }

    function handleMouseLeave() {
      pointer = null;
      setHoveredElement(null);
    }

    document.addEventListener('mousemove', handleMouseMove, true);
    document.addEventListener('scroll', scheduleUpdate, true);
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove, true);
      document.removeEventListener('scroll', scheduleUpdate, true);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', scheduleUpdate);
      if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    };
  }, [active]);

  if (!active || !hoveredElement) return null;

  const tagName = hoveredElement.tagName ? hoveredElement.tagName.toLowerCase() : 'n/a';

  return (
    <>
      {showBorder && elementRect && <Border elementRect={elementRect} />}

      <Tooltip
        mousePos={{
          top: mousePos.y + 10,
          left: mousePos.x + 10,
        }}
      >
        <Tag
          tag={tagName}
          classes={computedStyles.classes}
        />
        <Clutter
          height={computedStyles.clutter.height}
          width={computedStyles.clutter.width}
          margin={computedStyles.clutter.margin}
          padding={computedStyles.clutter.padding}
        />
        <Font
          fontFamily={computedStyles.styles.fontFamily}
        />
        <Properties
          properties={[
            { label: 'Color: ', value: computedStyles.styles.color },
            { label: 'Background: ', value: computedStyles.styles.backgroundColor },
            { label: 'Display: ', value: computedStyles.styles.display },
            { label: 'Font size: ', value: computedStyles.styles.fontSize },
            { label: 'Position: ', value: computedStyles.styles.position },
          ]}
        />
      </Tooltip>
    </>
  );
}

export default Inspector;
